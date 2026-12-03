import { NextRequest, NextResponse } from 'next/server';
import { processSignedWebhookEvent } from '@/lib/payment';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-grand-hotel-signature');
    const result = processSignedWebhookEvent(rawBody, signature);
    return NextResponse.json(result);
  } catch (err) {
    const status = (err as Error & { status?: number })?.status || 400;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Webhook processing failed' },
      { status }
    );
  }
}
