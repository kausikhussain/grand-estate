import { NextRequest, NextResponse } from 'next/server';
import { searchAvailability } from '@/lib/booking';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      checkIn?: string;
      checkOut?: string;
      adults?: number;
      children?: number;
      floorNumber?: number | null;
      categorySlug?: string | null;
    };

    const result = searchAvailability({
      checkIn: String(body.checkIn || ''),
      checkOut: String(body.checkOut || ''),
      adults: Number(body.adults ?? 2),
      children: Number(body.children ?? 0),
      floorNumber: body.floorNumber !== undefined && body.floorNumber !== null ? Number(body.floorNumber) : null,
      categorySlug: body.categorySlug ? String(body.categorySlug) : null,
    });

    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid availability query' },
      { status: 400 }
    );
  }
}
