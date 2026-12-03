import { NextRequest, NextResponse } from 'next/server';
import { BookingConflictError, createReservationHold } from '@/lib/booking';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      roomId?: string;
      checkIn?: string;
      checkOut?: string;
      adults?: number;
      children?: number;
      guestName?: string;
      guestEmail?: string;
      guestPhone?: string;
      specialRequests?: string;
    };

    const hold = createReservationHold({
      roomId: String(body.roomId || ''),
      checkIn: String(body.checkIn || ''),
      checkOut: String(body.checkOut || ''),
      adults: Number(body.adults ?? 2),
      children: Number(body.children ?? 0),
      guestName: String(body.guestName || ''),
      guestEmail: String(body.guestEmail || ''),
      guestPhone: String(body.guestPhone || ''),
      specialRequests: body.specialRequests ? String(body.specialRequests) : '',
    });

    return NextResponse.json(hold, { status: 201 });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to place reservation hold' },
      { status: 400 }
    );
  }
}
