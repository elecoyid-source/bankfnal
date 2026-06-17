'use client';

import { useLatestRates, useBestRates } from '@/hooks/useRates';
import { formatRate } from '@/lib/utils';
import { RefreshCw } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export function Hero() {
  const { data: rates } = useLatestRates('USD');
  const { data: best } = useBestRates();
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const usdRates = rates?.flatMap((r) => r.rates.filter((x) => x.currencyCode === 'USD')) ?? [];
  const avgSell = usdRates.length
    ? usdRates.reduce((s, r) => s + r.sellingRate, 0) / usdRates.length
    : 0;
  const avgSpread = usdRates.length
    ? usdRates.reduce((s, r) => s + r.spread, 0) / usdRates.length
    : 0;
  const bestSellRate = best?.find((b) => b.currency === 'USD')?.bestSell.rate;

  const handleRefresh = async () => {
    setRefreshing(true);
    await qc.invalidateQueries({ queryKey: ['rates'] });
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0D3A22] to-[#0f4a2a] text-white">
      {/* decorative circle */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C9880A]/10" />
      <div className="pointer-events-none absolute -bottom-8 left-1/3 h-48 w-48 rounded-full bg-white/5" />

      <div className="relative mx-auto max-w-7xl px-4 py-8">
        <div className="mb-1 flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green-400" />
          <span className="text-xs text-white/60">Live · Updated every 3 hours</span>
        </div>
        <h1 className="mb-1 text-2xl font-bold md:text-3xl">
          Ethiopian Banking <span className="text-[#C9880A]">Intelligence</span> Platform
        </h1>
        <p className="mb-6 text-sm text-white/60">
          Real-time exchange rates from all 19 Ethiopian banks · ESX capital markets · Service fee comparisons
        </p>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: 'Banks Tracked', value: '19', sub: 'Commercial banks' },
            { label: 'Best USD Sell', value: bestSellRate ? formatRate(bestSellRate) : '—', sub: 'ETB per USD' },
            { label: 'Market Average', value: avgSell ? formatRate(avgSell) : '—', sub: 'USD sell rate' },
            { label: 'Avg Spread', value: avgSpread ? formatRate(avgSpread) : '—', sub: 'ETB buy-sell gap' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-white/10 bg-white/8 p-4">
              <div className="font-mono text-xl font-bold text-[#C9880A]">{s.value}</div>
              <div className="mt-0.5 text-xs font-medium">{s.label}</div>
              <div className="text-[10px] text-white/40">{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-white/40">
            ⚠️ Rates are informational only. Not official NBE rates.
          </p>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing…' : 'Refresh Rates'}
          </button>
        </div>
      </div>
    </div>
  );
}
