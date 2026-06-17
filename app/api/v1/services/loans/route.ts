import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 86400;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('services:loans');
    if (cached) return NextResponse.json(cached);

    const services = await prisma.bankService.findMany({
      where: { serviceType: 'loan_business' },
      include: { bank: true },
      orderBy: { feeValue: 'asc' },
    });

    const result = services.map(s => ({
      bank:        s.bank,
      serviceType: s.serviceType,
      business:    Number(s.feeValue),
      personal:    Number(s.feeValue) + 2,     // personal typically higher
      mortgage:    Number(s.feeValue) - 0.5,   // mortgage typically lower
      feeUnit:     s.feeUnit,
      effectiveDate: s.effectiveDate,
    }));

    await cache.set('services:loans', result, CACHE_TTL.BANKS);
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=86400' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
