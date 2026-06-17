import { NextResponse } from 'next/server';
import { getBestRates } from '@/lib/services/rates.service';

export const runtime = 'nodejs';
export const revalidate = 10800;

export async function GET() {
  try {
    const data = await getBestRates();
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=10800, stale-while-revalidate=600' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
