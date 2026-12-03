import { NextRequest, NextResponse } from 'next/server';
import { getReservationByRefAndToken } from '@/lib/booking';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  const { ref } = await context.params;
  const token =
    request.nextUrl.searchParams.get('token') ||
    request.headers.get('x-reservation-token') ||
    '';

  if (!token) {
    return NextResponse.json(
      { error: 'Reservation access token is required.' },
      { status: 401 }
    );
  }

  const record = getReservationByRefAndToken(ref, token);
  if (record === 'UNAUTHORIZED') {
    return NextResponse.json(
      { error: 'Invalid reservation access token.' },
      { status: 403 }
    );
  }
  if (!record) {
    return NextResponse.json(
      { error: 'Reservation reference not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json(record, { headers: { 'Cache-Control': 'no-store' } });
}
