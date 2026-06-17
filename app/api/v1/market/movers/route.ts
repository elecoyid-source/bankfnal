import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const cached = await cache.get<any>('market:movers');
    if (cached) return NextResponse.json(cached);

    const today = new Date(); today.setHours(0,0,0,0);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

    const prices = await prisma.marketPrice.findMany({
      where: { priceDate: { gte: yesterday } },
      include: { security: true },
      orderBy: { priceDate: 'desc' },
    });

    // Keep latest price per security
    const latest = Object.values(
      prices.reduce((acc: Record<string, any>, p) => {
        if (!acc[p.securityId]) acc[p.securityId] = p;
        return acc;
      }, {})
    );

    const sorted = [...latest].sort((a: any, b: any) => Number(b.changePct) - Number(a.changePct));

    const fmt = (p: any) => ({
      ticker:      p.security.ticker,
      companyName: p.security.companyName,
      sector:      p.security.sector,
      closePrice:  Number(p.closePrice),
      changePct:   Number(p.changePct),
      volume:      Number(p.volume),
    });

    const result = {
      gainers: sorted.slice(0, 5).map(fmt),
      losers:  [...sorted].reverse().slice(0, 5).map(fmt),
    };

    await cache.set('market:movers', result, CACHE_TTL.MARKET);
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=60' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
