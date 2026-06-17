'use client';

import { useState, useMemo } from 'react';
import { BankRate } from '@/types';
import { formatRate, formatChange, CURRENCY_FLAGS } from '@/lib/utils';
import { BankLogo } from '@/components/ui/BankLogo';
import { Sparkline } from '@/components/ui/Sparkline';
import { Badge, Change, Skeleton } from '@/components/ui/index';
import { ArrowUpDown, Search } from 'lucide-react';

type SortKey = 'buy_desc' | 'sell_asc' | 'sell_desc' | 'spread_asc';

interface Props {
  rates: BankRate[];
  currency: string;
  loading?: boolean;
}

export function RateTable({ rates, currency, loading }: Props) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('sell_asc');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return rates
      .filter(
        (r) =>
          !q ||
          r.bank.name.toLowerCase().includes(q) ||
          r.bank.shortCode.toLowerCase().includes(q)
      )
      .map((r) => {
        const cur = r.rates.find((x) => x.currencyCode === currency);
        return { ...r, cur };
      })
      .filter((r) => r.cur)
      .sort((a, b) => {
        const [ac, bc] = [a.cur!, b.cur!];
        if (sort === 'sell_asc')  return ac.sellingRate - bc.sellingRate;
        if (sort === 'sell_desc') return bc.sellingRate - ac.sellingRate;
        if (sort === 'buy_desc')  return bc.buyingRate  - ac.buyingRate;
        if (sort === 'spread_asc') return ac.spread - bc.spread;
        return 0;
      });
  }, [rates, currency, search, sort]);

  const sells  = filtered.map((r) => r.cur!.sellingRate);
  const buys   = filtered.map((r) => r.cur!.buyingRate);
  const minSell = Math.min(...sells);
  const maxBuy  = Math.max(...buys);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-[#E0DDD6] bg-white p-4">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-4 w-48" />
            <div className="ml-auto flex gap-8">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Controls */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search bank..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[#E0DDD6] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1B6B45]"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-lg border border-[#E0DDD6] bg-white px-3 py-2 text-sm outline-none focus:border-[#1B6B45]"
        >
          <option value="sell_asc">Sell: Low → High</option>
          <option value="sell_desc">Sell: High → Low</option>
          <option value="buy_desc">Buy: Best First</option>
          <option value="spread_asc">Narrowest Spread</option>
        </select>
        <span className="text-xs text-gray-400">{filtered.length} of {rates.length} banks</span>
      </div>

      {/* Table header */}
      <div className="mb-1 grid grid-cols-[2rem_1fr_6rem_6rem_5rem_5rem_4rem] items-center gap-2 px-4 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        <span>#</span>
        <span>Bank</span>
        <span className="text-right text-green-700">Buy (ETB)</span>
        <span className="text-right text-red-700">Sell (ETB)</span>
        <span className="text-right">Spread</span>
        <span className="text-right">24h</span>
        <span className="text-right">Trend</span>
      </div>

      {/* Rows */}
      <div className="space-y-1.5">
        {filtered.map((r, i) => {
          const cur = r.cur!;
          const isBestBuy  = cur.buyingRate  === maxBuy;
          const isBestSell = cur.sellingRate === minSell;
          const chg = r.changePercent ?? 0;
          return (
            <div
              key={r.bank.id}
              className="rate-row-hover grid grid-cols-[2rem_1fr_6rem_6rem_5rem_5rem_4rem] items-center gap-2 rounded-xl border border-[#E0DDD6] bg-white px-4 py-3 transition-all"
            >
              {/* Rank */}
              <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                i === 0 ? 'bg-[#C9880A] text-white' :
                i === 1 ? 'bg-gray-400 text-white' :
                i === 2 ? 'bg-amber-700 text-white' :
                'bg-[#F7F5F0] text-gray-500'
              }`}>{i + 1}</div>

              {/* Bank */}
              <div className="flex min-w-0 items-center gap-3">
                <BankLogo code={r.bank.shortCode} size={36} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 truncate text-sm font-semibold text-gray-900">
                    <span className="truncate">{r.bank.name}</span>
                    {isBestBuy  && <Badge variant="success">BEST BUY</Badge>}
                    {isBestSell && <Badge variant="gold">BEST SELL</Badge>}
                  </div>
                  <div className="text-xs text-gray-400">{r.bank.bankType.replace('_', ' ')}</div>
                </div>
              </div>

              {/* Buy */}
              <div className="font-mono text-sm font-bold text-right text-green-700">
                {formatRate(cur.buyingRate)}
              </div>

              {/* Sell */}
              <div className="font-mono text-sm font-bold text-right text-red-700">
                {formatRate(cur.sellingRate)}
              </div>

              {/* Spread */}
              <div className="font-mono text-xs text-right text-gray-400">
                {formatRate(cur.spread)}
              </div>

              {/* Change */}
              <div className="text-right">
                <Change value={chg} />
              </div>

              {/* Sparkline */}
              <div className="flex justify-end">
                <Sparkline change={chg} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
