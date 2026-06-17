import { NextRequest, NextResponse } from 'next/server';
import { getLatestRates } from '@/lib/services/rates.service';

export const runtime = 'nodejs';
export const revalidate = 10800;

export async function GET(req: NextRequest) {
  try {
    const currency = req.nextUrl.searchParams.get('currency') || 'USD';
    const bank     = req.nextUrl.searchParams.get('bank') || undefined;
    const data     = await getLatestRates(currency.toUpperCase(), bank);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=10800, stale-while-revalidate=600' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
