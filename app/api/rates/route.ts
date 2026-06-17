import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const revalidate = 10800; // 3 hours

export async function GET(req: NextRequest) {
  const currency = req.nextUrl.searchParams.get('currency') || 'USD';
  const bank = req.nextUrl.searchParams.get('bank') || '';

  try {
    const params = new URLSearchParams({ currency });
    if (bank) params.set('bank', bank);

    const res = await fetch(`${API_URL}/v1/rates/latest?${params}`, {
      next: { revalidate: 10800 },
    });

    if (!res.ok) throw new Error(`Backend returned ${res.status}`);

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=10800, stale-while-revalidate=600',
        'X-Data-Source': 'ethiobanks-backend',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch rates', detail: String(err) }, { status: 502 });
  }
}
