import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { processSignedWebhookEvent, signWebhookPayload } from '@/lib/payment';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    if ((process.env.PAYMENT_MODE || 'sandbox') !== 'sandbox') {
      return NextResponse.json({ error: 'Sandbox payment simulator is disabled in live mode.' }, { status: 403 });
    }

    const body = (await request.json()) as {
      bookingReference?: string;
      accessToken?: string;
      providerOrderId?: string;
      outcome?: 'success' | 'fail';
    };

    const ref = String(body.bookingReference || '');
    const token = String(body.accessToken || '');
    const orderId = String(body.providerOrderId || '');
    const outcome = body.outcome === 'fail' ? 'fail' : 'success';

    const db = getDb();
    const res = db
      .prepare(`SELECT id, access_token FROM reservations WHERE booking_reference = ? LIMIT 1`)
      .get(ref) as { id: string; access_token: string } | undefined;

    if (!res) {
      return NextResponse.json({ error: 'Reservation not found.' }, { status: 404 });
    }
    const expected = Buffer.from(res.access_token);
    const provided = Buffer.from(token);
    if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
      return NextResponse.json({ error: 'Invalid reservation token.' }, { status: 401 });
    }

    const eventPayload = {
      eventId: `evt_sbx_${crypto.randomBytes(8).toString('hex')}`,
      eventType: outcome === 'fail' ? 'payment.failed' : 'payment.captured',
      providerOrderId: orderId,
      providerPaymentId: `pay_sbx_${crypto.randomBytes(6).toString('hex')}`,
      reason: outcome === 'fail' ? 'Simulated card decline triggered by guest in Sandbox Mode.' : undefined,
    };

    const rawJson = JSON.stringify(eventPayload);
    const signature = signWebhookPayload(rawJson);
    const result = processSignedWebhookEvent(rawJson, signature);

    return NextResponse.json({
      ...result,
      eventId: eventPayload.eventId,
      providerPaymentId: eventPayload.providerPaymentId,
      signatureVerified: true,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Sandbox simulation failed' },
      { status: 400 }
    );
  }
}
