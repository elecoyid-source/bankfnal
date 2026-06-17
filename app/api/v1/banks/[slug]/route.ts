import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const runtime = 'nodejs';

export async function GET(_: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const bank = await prisma.bank.findUnique({ where: { slug: params.slug } });
    if (!bank) return NextResponse.json({ error: 'Bank not found' }, { status: 404 });
    return NextResponse.json(bank, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
