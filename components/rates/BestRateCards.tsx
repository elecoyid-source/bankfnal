'use client';

import { BankRate } from '@/types';
import { formatRate } from '@/lib/utils';
import { BankLogo } from '@/components/ui/BankLogo';
import { Trophy, TrendingDown } from 'lucide-react';

interface Props {
  rates: BankRate[];
  currency: string;
}

export function BestRateCards({ rates, currency }: Props) {
  const withCur = rates
    .map((r) => ({ ...r, cur: r.rates.find((x) => x.currencyCode === currency) }))
    .filter((r) => r.cur);

  if (!withCur.length) return null;

  const bestBuyRow  = withCur.reduce((a, b) => (b.cur!.buyingRate  > a.cur!.buyingRate  ? b : a));
  const bestSellRow = withCur.reduce((a, b) => (b.cur!.sellingRate < a.cur!.sellingRate ? b : a));

  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* Best Buy */}
      <div className="relative overflow-hidden rounded-xl border border-green-200 bg-white p-4">
        <div className="absolute right-0 top-0 h-1 w-full bg-green-600" />
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-green-700">
          <Trophy size={12} /> Best Buying Rate
        </div>
        <div className="flex items-center gap-3">
          <BankLogo code={bestBuyRow.bank.shortCode} size={40} />
          <div>
            <div className="text-sm font-semibold text-gray-800">{bestBuyRow.bank.name}</div>
            <div className="font-mono text-2xl font-bold text-green-700">
              {formatRate(bestBuyRow.cur!.buyingRate)}
              <span className="ml-1 text-sm font-normal text-gray-400">ETB/{currency}</span>
            </div>
            <div className="text-xs text-gray-400">Sell your {currency} here for maximum ETB</div>
          </div>
        </div>
      </div>

      {/* Best Sell */}
      <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-white p-4">
        <div className="absolute right-0 top-0 h-1 w-full bg-amber-500" />
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
          <TrendingDown size={12} /> Best Selling Rate
        </div>
        <div className="flex items-center gap-3">
          <BankLogo code={bestSellRow.bank.shortCode} size={40} />
          <div>
            <div className="text-sm font-semibold text-gray-800">{bestSellRow.bank.name}</div>
            <div className="font-mono text-2xl font-bold text-amber-700">
              {formatRate(bestSellRow.cur!.sellingRate)}
              <span className="ml-1 text-sm font-normal text-gray-400">ETB/{currency}</span>
            </div>
            <div className="text-xs text-gray-400">Buy {currency} at the lowest ETB price</div>
          </div>
        </div>
      </div>
    </div>
  );
}
