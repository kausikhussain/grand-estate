import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { getDb, getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ floors: getPropertySnapshot().floors });
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      id: string;
      name?: string;
      category?: string;
      description?: string;
      isPublic?: boolean;
    };
    const db = getDb();
    const row = db.prepare(`SELECT * FROM hotel_floors WHERE id = ?`).get(body.id) as Record<string, unknown> | undefined;
    if (!row) return NextResponse.json({ error: 'Floor not found' }, { status: 404 });

    db.prepare(
      `UPDATE hotel_floors SET name = ?, category = ?, description = ?, is_public = ? WHERE id = ?`
    ).run(
      body.name ?? String(row.name),
      body.category ?? String(row.category),
      body.description ?? String(row.description),
      body.isPublic !== undefined ? (body.isPublic ? 1 : 0) : Number(row.is_public),
      body.id
    );

    logAudit(admin.email, 'UPDATE_FLOOR', 'floor', body.id, body as Record<string, unknown>);
    return NextResponse.json({ floors: getPropertySnapshot().floors });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update floor' },
      { status: 400 }
    );
  }
}
