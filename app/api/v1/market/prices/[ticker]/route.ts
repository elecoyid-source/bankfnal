import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const ticker = params.ticker.toUpperCase();
    const limit  = parseInt(req.nextUrl.searchParams.get('limit') || '365');

    const sec = await prisma.capitalMarketSecurity.findUnique({ where: { ticker } });
    if (!sec) return NextResponse.json({ error: 'Security not found' }, { status: 404 });

    const prices = await prisma.marketPrice.findMany({
      where: { securityId: sec.id },
      orderBy: { priceDate: 'asc' },
      take: limit,
    });

    const result = {
      security: sec,
      prices: prices.map(p => ({
        date:       p.priceDate,
        open:       Number(p.openPrice),
        high:       Number(p.highPrice),
        low:        Number(p.lowPrice),
        close:      Number(p.closePrice),
        volume:     Number(p.volume),
        turnover:   Number(p.turnover),
        changePct:  Number(p.changePct),
      })),
    };

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=900' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
