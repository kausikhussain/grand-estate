import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      bookingReference?: string;
      accessToken?: string;
      reason?: string;
    };

    const ref = String(body.bookingReference || '');
    const token = String(body.accessToken || '');
    if (!ref || !token) {
      return NextResponse.json({ error: 'Booking reference and token are required.' }, { status: 401 });
    }

    const db = getDb();
    const row = db
      .prepare(`SELECT id, status, access_token FROM reservations WHERE booking_reference = ? LIMIT 1`)
      .get(ref) as { id: string; status: string; access_token: string } | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Reservation not found.' }, { status: 404 });
    }

    const expected = Buffer.from(row.access_token);
    const provided = Buffer.from(token);
    if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
      return NextResponse.json({ error: 'Invalid reservation token.' }, { status: 403 });
    }

    if (row.status === 'CANCELLED') {
      return NextResponse.json({ status: 'CANCELLED', alreadyCancelled: true });
    }

    const nowIso = new Date().toISOString();
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`UPDATE reservations SET status = 'CANCELLED', updated_at = ? WHERE id = ?`).run(
        nowIso,
        row.id
      );
      db.prepare(
        `UPDATE reservation_holds SET released_at = ? WHERE reservation_id = ? AND released_at IS NULL`
      ).run(nowIso, row.id);
      db.prepare(
        `INSERT INTO booking_status_history (id, reservation_id, from_status, to_status, note)
         VALUES (?, ?, ?, 'CANCELLED', ?)`
      ).run(
        crypto.randomUUID(),
        row.id,
        row.status,
        body.reason ? String(body.reason).slice(0, 300) : 'Cancelled by guest.'
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return NextResponse.json({ status: 'CANCELLED', bookingReference: ref });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to cancel reservation' },
      { status: 400 }
    );
  }
}
