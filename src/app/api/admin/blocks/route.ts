import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { validateStayDates } from '@/lib/booking';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const blocks = db
    .prepare(
      `SELECT b.*, r.room_number
       FROM availability_blocks b
       JOIN rooms r ON r.id = b.room_id
       ORDER BY b.start_date ASC`
    )
    .all();

  return NextResponse.json({ blocks });
}

export async function POST(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      roomId?: string;
      startDate?: string;
      endDate?: string;
      reason?: string;
    };

    const roomId = String(body.roomId || '');
    const startDate = String(body.startDate || '');
    const endDate = String(body.endDate || '');
    const reason = String(body.reason || 'Scheduled Maintenance / Operational Block').trim();

    const dateCheck = validateStayDates(startDate, endDate);
    if (!dateCheck.valid) {
      return NextResponse.json({ error: dateCheck.error }, { status: 400 });
    }

    const db = getDb();
    const id = crypto.randomUUID();
    db.prepare(
      `INSERT INTO availability_blocks (id, room_id, start_date, end_date, reason, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, roomId, startDate, endDate, reason, admin.email);

    logAudit(admin.email, 'CREATE_AVAILABILITY_BLOCK', 'availability_block', id, {
      roomId,
      startDate,
      endDate,
      reason,
    });

    const blocks = db
      .prepare(
        `SELECT b.*, r.room_number FROM availability_blocks b JOIN rooms r ON r.id = b.room_id ORDER BY b.start_date ASC`
      )
      .all();

    return NextResponse.json({ id, blocks }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create availability block' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = request.nextUrl.searchParams.get('id') || '';
  if (!id) return NextResponse.json({ error: 'Block id required' }, { status: 400 });

  const db = getDb();
  db.prepare(`DELETE FROM availability_blocks WHERE id = ?`).run(id);
  logAudit(admin.email, 'DELETE_AVAILABILITY_BLOCK', 'availability_block', id, {});

  const blocks = db
    .prepare(
      `SELECT b.*, r.room_number FROM availability_blocks b JOIN rooms r ON r.id = b.room_id ORDER BY b.start_date ASC`
    )
    .all();

  return NextResponse.json({ blocks });
}
