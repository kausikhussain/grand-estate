import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { getDb, getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const snap = getPropertySnapshot();
  return NextResponse.json({ rooms: snap.rooms, categories: snap.categories });
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      roomId?: string;
      name?: string;
      status?: 'AVAILABLE' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
      viewOrientation?: string;
      hasBathtub?: boolean;
      hasWalkInShower?: boolean;
      hasDoubleVanity?: boolean;
      stoneFinish?: string;
      categoryId?: string;
      nightlyRatePaise?: number;
      glbUrl?: string | null;
    };

    const db = getDb();

    if (body.roomId) {
      const room = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(body.roomId) as Record<string, unknown> | undefined;
      if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

      db.prepare(`UPDATE rooms SET name = ?, status = ?, view_orientation = ? WHERE id = ?`).run(
        body.name ?? String(room.name),
        body.status ?? String(room.status),
        body.viewOrientation ?? String(room.view_orientation),
        body.roomId
      );

      const bath = db.prepare(`SELECT * FROM bathrooms WHERE room_id = ?`).get(body.roomId) as Record<string, unknown> | undefined;
      if (bath) {
        const nextBathtub = body.hasBathtub !== undefined ? (body.hasBathtub ? 1 : 0) : Number(bath.has_bathtub);
        db.prepare(
          `UPDATE bathrooms SET
            has_bathtub = ?, has_walk_in_shower = ?, has_double_vanity = ?, stone_finish = ?,
            bathtub_description = ?
           WHERE room_id = ?`
        ).run(
          nextBathtub,
          body.hasWalkInShower !== undefined ? (body.hasWalkInShower ? 1 : 0) : Number(bath.has_walk_in_shower),
          body.hasDoubleVanity !== undefined ? (body.hasDoubleVanity ? 1 : 0) : Number(bath.has_double_vanity),
          body.stoneFinish ?? String(bath.stone_finish),
          nextBathtub
            ? (bath.bathtub_description ? String(bath.bathtub_description) : 'Freestanding sculpted mineral limestone soaking bathtub with bronze floor-mounted spout.')
            : null,
          body.roomId
        );
      }

      logAudit(admin.email, 'UPDATE_ROOM', 'room', body.roomId, body as Record<string, unknown>);
    }

    if (body.categoryId) {
      if (body.nightlyRatePaise !== undefined && body.nightlyRatePaise >= 100000) {
        db.prepare(`UPDATE rate_plans SET nightly_rate_paise = ? WHERE category_id = ? AND is_default = 1`).run(
          Math.round(body.nightlyRatePaise),
          body.categoryId
        );
      }
      if (body.glbUrl !== undefined) {
        const safeUrl = body.glbUrl ? body.glbUrl.trim() : null;
        if (safeUrl && !(safeUrl.startsWith('/') || safeUrl.startsWith('https://'))) {
          return NextResponse.json({ error: 'GLB URL must start with / or https://' }, { status: 400 });
        }
        db.prepare(`UPDATE room_3d_assets SET glb_url = ? WHERE category_id = ?`).run(
          safeUrl,
          body.categoryId
        );
      }
      logAudit(admin.email, 'UPDATE_CATEGORY', 'room_category', body.categoryId, body as Record<string, unknown>);
    }

    const snap = getPropertySnapshot();
    return NextResponse.json({ rooms: snap.rooms, categories: snap.categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Room update failed' },
      { status: 400 }
    );
  }
}
