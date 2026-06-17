import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 10800;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('rankings:today');
    if (cached) return NextResponse.json(cached);

    const today = new Date(); today.setHours(0,0,0,0);

    let rankings = await prisma.bankRanking.findMany({
      where: { rankDate: today },
      include: { bank: true },
      orderBy: { rankPosition: 'asc' },
    });

    // Fall back to latest available rankings
    if (!rankings.length) {
      rankings = await prisma.bankRanking.findMany({
        include: { bank: true },
        orderBy: [{ rankDate: 'desc' }, { rankPosition: 'asc' }],
        take: 25,
      });
    }

    const result = rankings.map(r => ({
      bank: r.bank,
      rankPosition: r.rankPosition,
      rankDate: r.rankDate,
      rateScore:    Number(r.rateScore),
      spreadScore:  Number(r.spreadScore),
      serviceScore: Number(r.serviceScore),
      digitalScore: Number(r.digitalScore),
      reviewScore:  Number(r.reviewScore),
      overallScore: Number(r.overallScore),
    }));

    await cache.set('rankings:today', result, CACHE_TTL.RANKINGS);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'public, s-maxage=10800' } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
