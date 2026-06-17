import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export const runtime = 'nodejs';
export const revalidate = 86400;

export async function GET() {
  try {
    const cached = await cache.get<any[]>('banks:all');
    if (cached) return NextResponse.json(cached, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });

    const banks = await prisma.bank.findMany({
      where: { isActive: true },
      orderBy: [{ bankType: 'asc' }, { name: 'asc' }],
    });

    await cache.set('banks:all', banks, CACHE_TTL.BANKS);
    return NextResponse.json(banks, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
