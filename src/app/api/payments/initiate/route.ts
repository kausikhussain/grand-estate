import { NextRequest, NextResponse } from 'next/server';
import { initiateSandboxPayment } from '@/lib/payment';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      bookingReference?: string;
      accessToken?: string;
      idempotencyKey?: string;
    };

    const result = initiateSandboxPayment(
      String(body.bookingReference || ''),
      String(body.accessToken || ''),
      String(body.idempotencyKey || '')
    );

    return NextResponse.json(result);
  } catch (err) {
    const status = (err as Error & { status?: number })?.status || 400;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Payment initiation failed' },
      { status }
    );
  }
}
