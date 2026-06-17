import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();

    // Verify webhook signature
    const chapaSignature = req.headers.get('x-chapa-signature');
    // In production: verify HMAC signature using CHAPA_WEBHOOK_SECRET
    // For now we validate the payload structure
    if (!payload.tx_ref || !payload.status) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    if (payload.status !== 'success') {
      return NextResponse.json({ received: true });
    }

    // tx_ref format: eb-{userId8chars}-{timestamp}
    const parts  = payload.tx_ref.split('-');
    const userId8 = parts[1];
    if (!userId8) return NextResponse.json({ error: 'Bad tx_ref' }, { status: 400 });

    // Find user by partial ID prefix
    const users = await prisma.user.findMany({
      where: { id: { startsWith: userId8 } },
      take: 1,
    });
    if (!users.length) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const userId = users[0].id;
    const tier   = payload.amount <= 399 ? 'pro' : 'business';
    const now    = new Date();
    const expires = new Date(now);
    expires.setMonth(expires.getMonth() + 1);
    expires.setDate(expires.getDate() + 3); // 3-day grace

    await prisma.user.update({
      where: { id: userId },
      data:  { tier: tier as any, subscriptionExpiresAt: expires },
    });

    await prisma.subscription.create({
      data: {
        userId,
        tier:            tier as any,
        amount:          payload.amount,
        currency:        'ETB',
        paymentProvider: 'chapa',
        paymentRef:      payload.tx_ref,
        startsAt:        now,
        expiresAt:       expires,
        status:          'active',
      },
    });

    console.log(`✅ Subscription activated: user=${userId} tier=${tier}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Webhook error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
