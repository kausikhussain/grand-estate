import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const reservations = db
    .prepare(
      `SELECT r.*, g.full_name AS guest_name, g.email AS guest_email, g.phone AS guest_phone,
              rm.room_number, c.name AS category_name,
              p.status AS payment_status, p.provider_order_id, p.provider_payment_id, p.refund_amount_paise
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN reservation_rooms rr ON rr.reservation_id = r.id
       JOIN rooms rm ON rm.id = rr.room_id
       JOIN room_categories c ON c.id = rr.category_id
       LEFT JOIN payments p ON p.reservation_id = r.id
       ORDER BY r.created_at DESC
       LIMIT 100`
    )
    .all();

  const auditLogs = db
    .prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 40`)
    .all();

  return NextResponse.json({ reservations, auditLogs });
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      reservationId: string;
      action: 'cancel' | 'refund';
      note?: string;
    };

    const db = getDb();
    const row = db
      .prepare(`SELECT * FROM reservations WHERE id = ? LIMIT 1`)
      .get(body.reservationId) as Record<string, unknown> | undefined;

    if (!row) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });

    const nowIso = new Date().toISOString();
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`UPDATE reservations SET status = 'CANCELLED', updated_at = ? WHERE id = ?`).run(
        nowIso,
        body.reservationId
      );
      db.prepare(
        `UPDATE reservation_holds SET released_at = ? WHERE reservation_id = ? AND released_at IS NULL`
      ).run(nowIso, body.reservationId);

      if (body.action === 'refund') {
        db.prepare(
          `UPDATE payments SET status = 'REFUNDED', refund_amount_paise = amount_paise, updated_at = ? WHERE reservation_id = ? AND status = 'CAPTURED'`
        ).run(nowIso, body.reservationId);
      }

      db.prepare(
        `INSERT INTO booking_status_history (id, reservation_id, from_status, to_status, note)
         VALUES (?, ?, ?, 'CANCELLED', ?)`
      ).run(
        crypto.randomUUID(),
        body.reservationId,
        String(row.status),
        body.note ||
          (body.action === 'refund'
            ? `Cancelled & sandbox refund authorized by ${admin.email}`
            : `Cancelled operationally by ${admin.email}`)
      );

      logAudit(admin.email, body.action === 'refund' ? 'REFUND_RESERVATION' : 'CANCEL_RESERVATION', 'reservation', body.reservationId, {
        bookingReference: row.booking_reference,
      });

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update reservation' },
      { status: 400 }
    );
  }
}
