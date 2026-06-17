import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 900;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('market:securities');
    if (cached) return NextResponse.json(cached);

    const securities = await prisma.capitalMarketSecurity.findMany({
      where: { isActive: true },
      orderBy: { ticker: 'asc' },
    });

    const result = await Promise.all(securities.map(async (sec) => {
      const latest = await prisma.marketPrice.findFirst({
        where: { securityId: sec.id },
        orderBy: { priceDate: 'desc' },
      });
      return {
        ...sec,
        closePrice:  latest ? Number(latest.closePrice)  : null,
        openPrice:   latest ? Number(latest.openPrice)   : null,
        highPrice:   latest ? Number(latest.highPrice)   : null,
        lowPrice:    latest ? Number(latest.lowPrice)    : null,
        changePct:   latest ? Number(latest.changePct)   : null,
        volume:      latest ? Number(latest.volume)      : null,
      };
    }));

    await cache.set('market:securities', result, CACHE_TTL.MARKET);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'public, s-maxage=900' } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
