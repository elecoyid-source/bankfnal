import { NextRequest } from 'next/server';
import { getLatestRates } from '@/lib/services/rates.service';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const currency = req.nextUrl.searchParams.get('currency') || 'USD';
  const rates    = await getLatestRates(currency.toUpperCase());
  const today    = new Date().toISOString().split('T')[0];

  const csv = [
    'Bank Name,Code,Type,Buy Rate (ETB),Sell Rate (ETB),Mid Rate,Spread,Date',
    ...rates.map(r => {
      const c = r.rates[0];
      return `"${r.bank.name}",${r.bank.shortCode},${r.bank.bankType},${c.buyingRate},${c.sellingRate},${c.midRate},${c.spread},${today}`;
    }),
  ].join('\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="ethiobanks-${currency}-${today}.csv"`,
    },
  });
}
