import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 3600;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('market:bonds');
    if (cached) return NextResponse.json(cached);

    const bonds = await prisma.capitalMarketSecurity.findMany({
      where: { instrumentType: { in: ['government_bond', 'corporate_bond', 't_bill'] }, isActive: true },
      orderBy: { ticker: 'asc' },
    });

    const result = bonds.map(b => ({
      id:           b.id,
      ticker:       b.ticker,
      name:         b.companyName,
      sector:       b.sector,
      instrumentType: b.instrumentType,
      coupon:       b.couponRate ? Number(b.couponRate) : null,
      yield:        b.couponRate ? Number(b.couponRate) + 0.5 : null,
      maturity:     b.maturityDate ? b.maturityDate.toISOString().split('T')[0] : null,
      faceValue:    b.faceValue ? Number(b.faceValue) : 1000,
      listedDate:   b.listedDate ? b.listedDate.toISOString().split('T')[0] : null,
    }));

    await cache.set('market:bonds', result, CACHE_TTL.MARKET);
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=3600' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
