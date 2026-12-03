import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { getDb, getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ facilities: getPropertySnapshot().facilities });
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      id: string;
      name?: string;
      description?: string;
      reservationRequired?: boolean;
      usageRestrictions?: string;
      glbUrl?: string | null;
    };

    const db = getDb();
    const row = db.prepare(`SELECT * FROM hotel_facilities WHERE id = ?`).get(body.id) as Record<string, unknown> | undefined;
    if (!row) return NextResponse.json({ error: 'Facility not found' }, { status: 404 });

    let nextGlb = row.glb_url ? String(row.glb_url) : null;
    if (body.glbUrl !== undefined) {
      const cleaned = body.glbUrl ? body.glbUrl.trim() : null;
      if (cleaned && !(cleaned.startsWith('/') || cleaned.startsWith('https://'))) {
        return NextResponse.json({ error: 'Facility GLB URL must start with / or https://' }, { status: 400 });
      }
      nextGlb = cleaned;
    }

    db.prepare(
      `UPDATE hotel_facilities SET name = ?, description = ?, reservation_required = ?, usage_restrictions = ?, glb_url = ? WHERE id = ?`
    ).run(
      body.name ?? String(row.name),
      body.description ?? String(row.description),
      body.reservationRequired !== undefined ? (body.reservationRequired ? 1 : 0) : Number(row.reservation_required),
      body.usageRestrictions ?? String(row.usage_restrictions),
      nextGlb,
      body.id
    );

    logAudit(admin.email, 'UPDATE_FACILITY', 'facility', body.id, body as Record<string, unknown>);
    return NextResponse.json({ facilities: getPropertySnapshot().facilities });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Facility update failed' },
      { status: 400 }
    );
  }
}
