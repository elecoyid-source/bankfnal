import { NextRequest, NextResponse } from 'next/server';
import { getRateHistory } from '@/lib/services/rates.service';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  { params }: { params: { bankSlug: string; currency: string } }
) {
  try {
    const from = req.nextUrl.searchParams.get('from') || undefined;
    const to   = req.nextUrl.searchParams.get('to')   || undefined;
    const data = await getRateHistory(params.bankSlug, params.currency.toUpperCase(), from, to);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
