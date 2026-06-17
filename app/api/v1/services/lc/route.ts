import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 86400;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('services:lc');
    if (cached) return NextResponse.json(cached);

    const services = await prisma.bankService.findMany({
      where: { serviceType: 'lc_issuance' },
      include: { bank: true },
      orderBy: { feeValue: 'asc' },
    });

    const result = services.map(s => ({
      bank:         s.bank,
      serviceType:  s.serviceType,
      issuancePct:  Number(s.feeValue),
      feeUnit:      s.feeUnit,
      amendment:    35 + Math.floor(Number(s.feeValue) * 10),   // illustrative
      swift:        40 + Math.floor(Number(s.feeValue) * 8),    // illustrative
      effectiveDate: s.effectiveDate,
    }));

    await cache.set('services:lc', result, CACHE_TTL.BANKS);
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=86400' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
