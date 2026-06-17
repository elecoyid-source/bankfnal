import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const runtime = 'nodejs';
export const revalidate = 3600;

export async function GET() {
  try {
    const upcoming = await prisma.capitalMarketSecurity.findMany({
      where: { instrumentType: 'equity', listedDate: { gte: new Date() } },
      orderBy: { listedDate: 'asc' },
    });

    const recent = await prisma.capitalMarketSecurity.findMany({
      where: {
        instrumentType: 'equity',
        listedDate: { gte: new Date(Date.now() - 90 * 86400000), lt: new Date() },
      },
      orderBy: { listedDate: 'desc' },
    });

    return NextResponse.json({ upcoming, recent }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
