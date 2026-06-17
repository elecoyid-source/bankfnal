import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getAuthUser, requireAuth } from '@/lib/auth';

export const runtime = 'nodejs';

const PRICES: Record<string, number> = { pro: 399, business: 2500 };

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  const authError = requireAuth(user);
  if (authError) return authError;

  try {
    const { tier } = await req.json();
    if (!PRICES[tier]) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
    }

    const profile = await prisma.user.findUnique({ where: { id: user!.sub } });
    if (!profile) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const amount = PRICES[tier];
    const txRef  = `eb-${user!.sub.slice(0,8)}-${Date.now()}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ethiobanks.com';

    const chapaRes = await fetch('https://api.chapa.co/v1/transaction/initialize', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${process.env.CHAPA_SECRET_KEY}`,
      },
      body: JSON.stringify({
        amount,
        currency: 'ETB',
        email:      profile.email,
        first_name: profile.name.split(' ')[0],
        last_name:  profile.name.split(' ').slice(1).join(' ') || 'User',
        tx_ref:     txRef,
        callback_url: `${appUrl}/account?upgraded=1`,
        return_url:   `${appUrl}/account?upgraded=1`,
        customization: {
          title:       `EthioBanks ${tier.charAt(0).toUpperCase() + tier.slice(1)} Plan`,
          description: `Monthly subscription — ETB ${amount}/month`,
          logo:        `${appUrl}/logo.png`,
        },
      }),
    });

    if (!chapaRes.ok) {
      const err = await chapaRes.text();
      console.error('Chapa error:', err);
      return NextResponse.json({ error: 'Payment initialization failed' }, { status: 502 });
    }

    const data = await chapaRes.json();
    return NextResponse.json({ checkoutUrl: data.data.checkout_url, txRef });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
