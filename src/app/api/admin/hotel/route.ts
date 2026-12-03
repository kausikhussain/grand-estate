import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest, logAudit } from '@/lib/auth';
import { getDb, getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ hotel: getPropertySnapshot().hotel });
}

export async function PATCH(request: NextRequest) {
  const admin = getAdminFromRequest(request);
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<{
      name: string;
      subtitle: string;
      tagline: string;
      description: string;
      demoDisclosure: string;
      currency: string;
      taxBps: number;
      serviceFeePaise: number;
      checkInTime: string;
      checkOutTime: string;
    }>;

    const db = getDb();
    const current = getPropertySnapshot().hotel;

    db.prepare(
      `UPDATE hotels SET
        name = ?, subtitle = ?, tagline = ?, description = ?, demo_disclosure = ?,
        currency = ?, tax_bps = ?, service_fee_paise = ?, check_in_time = ?, check_out_time = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(
      body.name ?? current.name,
      body.subtitle ?? current.subtitle,
      body.tagline ?? current.tagline,
      body.description ?? current.description,
      body.demoDisclosure ?? current.demoDisclosure,
      body.currency ?? current.currency,
      body.taxBps ?? current.taxBps,
      body.serviceFeePaise ?? current.serviceFeePaise,
      body.checkInTime ?? current.checkInTime,
      body.checkOutTime ?? current.checkOutTime,
      current.id
    );

    logAudit(admin.email, 'UPDATE_HOTEL', 'hotel', current.id, body as Record<string, unknown>);
    return NextResponse.json({ hotel: getPropertySnapshot().hotel });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Update hotel failed' },
      { status: 400 }
    );
  }
}
