import crypto from 'node:crypto';
import { getDb } from '@/lib/db';

function getWebhookSecret(): string {
  const configured = process.env.PAYMENT_WEBHOOK_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('PAYMENT_WEBHOOK_SECRET must be set in production');
  }
  return 'whsec_dev_grand_hotel_sandbox';
}

export function signWebhookPayload(rawJson: string): string {
  return crypto.createHmac('sha256', getWebhookSecret()).update(rawJson).digest('hex');
}

export function verifyWebhookSignature(rawJson: string, signatureHex: string | null): boolean {
  if (!signatureHex) return false;
  const expected = signWebhookPayload(rawJson);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signatureHex.trim(), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function initiateSandboxPayment(bookingReference: string, accessToken: string, idempotencyKey: string) {
  const db = getDb();
  const res = db
    .prepare(`SELECT * FROM reservations WHERE booking_reference = ? LIMIT 1`)
    .get(bookingReference) as Record<string, unknown> | undefined;

  if (!res) {
    throw new Error('Reservation not found');
  }

  const expected = Buffer.from(String(res.access_token));
  const provided = Buffer.from(accessToken || '');
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    const err = new Error('Unauthorized reservation token');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const existingByKey = db
    .prepare(`SELECT * FROM payments WHERE idempotency_key = ? LIMIT 1`)
    .get(idempotencyKey) as Record<string, unknown> | undefined;

  if (existingByKey) {
    return {
      paymentId: String(existingByKey.id),
      providerOrderId: String(existingByKey.provider_order_id),
      amountPaise: Number(existingByKey.amount_paise),
      currency: String(existingByKey.currency),
      status: String(existingByKey.status),
      mode: process.env.PAYMENT_MODE || 'sandbox',
    };
  }

  if (String(res.status) !== 'PENDING_PAYMENT') {
    throw new Error(`Reservation cannot accept payment in state ${String(res.status)}`);
  }

  const paymentId = crypto.randomUUID();
  const providerOrderId = `ord_sbx_${crypto.randomBytes(6).toString('hex')}`;

  db.prepare(
    `INSERT INTO payments (id, reservation_id, provider, provider_order_id, idempotency_key, amount_paise, currency, status)
     VALUES (?, ?, 'sandbox_razorpay', ?, ?, ?, ?, 'INITIATED')`
  ).run(
    paymentId,
    String(res.id),
    providerOrderId,
    idempotencyKey,
    Number(res.total_paise),
    String(res.currency)
  );

  return {
    paymentId,
    providerOrderId,
    amountPaise: Number(res.total_paise),
    currency: String(res.currency),
    status: 'INITIATED',
    mode: process.env.PAYMENT_MODE || 'sandbox',
  };
}

export interface WebhookEventPayload {
  eventId: string;
  eventType: 'payment.captured' | 'payment.failed';
  providerOrderId: string;
  providerPaymentId: string;
  reason?: string;
}

export function processSignedWebhookEvent(rawBody: string, signatureHex: string | null) {
  if (!verifyWebhookSignature(rawBody, signatureHex)) {
    const err = new Error('Invalid payment webhook signature');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const payload = JSON.parse(rawBody) as WebhookEventPayload;
  if (!payload.eventId || !payload.providerOrderId || !payload.eventType) {
    throw new Error('Malformed webhook event payload');
  }

  const db = getDb();
  const nowIso = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    const duplicate = db
      .prepare(`SELECT id FROM payment_webhook_events WHERE event_id = ? LIMIT 1`)
      .get(payload.eventId);

    if (duplicate) {
      db.exec('COMMIT');
      return { deduplicated: true, status: 'ALREADY_PROCESSED' };
    }

    const payment = db
      .prepare(`SELECT * FROM payments WHERE provider_order_id = ? LIMIT 1`)
      .get(payload.providerOrderId) as Record<string, unknown> | undefined;

    if (!payment) {
      throw new Error(`Payment order ${payload.providerOrderId} not found`);
    }

    const paymentId = String(payment.id);
    const reservationId = String(payment.reservation_id);

    db.prepare(
      `INSERT INTO payment_webhook_events (id, event_id, payment_id, event_type, signature_verified, payload_json)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).run(crypto.randomUUID(), payload.eventId, paymentId, payload.eventType, rawBody);

    if (payload.eventType === 'payment.captured') {
      db.prepare(
        `UPDATE payments SET status = 'CAPTURED', provider_payment_id = ?, updated_at = ? WHERE id = ?`
      ).run(payload.providerPaymentId, nowIso, paymentId);

      db.prepare(
        `UPDATE reservations SET status = 'CONFIRMED', updated_at = ? WHERE id = ?`
      ).run(nowIso, reservationId);

      db.prepare(
        `UPDATE reservation_holds SET released_at = ? WHERE reservation_id = ? AND released_at IS NULL`
      ).run(nowIso, reservationId);

      db.prepare(
        `INSERT INTO booking_status_history (id, reservation_id, from_status, to_status, note)
         VALUES (?, ?, 'PENDING_PAYMENT', 'CONFIRMED', ?)`
      ).run(
        crypto.randomUUID(),
        reservationId,
        `Signed sandbox webhook verified payment (${payload.providerPaymentId}).`
      );
    } else {
      db.prepare(
        `UPDATE payments SET status = 'FAILED', provider_payment_id = ?, updated_at = ? WHERE id = ?`
      ).run(payload.providerPaymentId || null, nowIso, paymentId);

      db.prepare(
        `UPDATE reservations SET status = 'PAYMENT_FAILED', updated_at = ? WHERE id = ?`
      ).run(nowIso, reservationId);

      db.prepare(
        `UPDATE reservation_holds SET released_at = ? WHERE reservation_id = ? AND released_at IS NULL`
      ).run(nowIso, reservationId);

      db.prepare(
        `INSERT INTO booking_status_history (id, reservation_id, from_status, to_status, note)
         VALUES (?, ?, 'PENDING_PAYMENT', 'PAYMENT_FAILED', ?)`
      ).run(
        crypto.randomUUID(),
        reservationId,
        payload.reason || 'Payment declined in sandbox authorization.'
      );
    }

    db.exec('COMMIT');
    return {
      deduplicated: false,
      status: payload.eventType === 'payment.captured' ? 'CONFIRMED' : 'PAYMENT_FAILED',
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
