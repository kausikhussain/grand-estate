import { NextResponse } from 'next/server';
import { getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const snapshot = getPropertySnapshot();
    return NextResponse.json(snapshot, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load property snapshot' },
      { status: 500 }
    );
  }
}
