'use client';

import { useLatestRates } from '@/hooks/useRates';
import { formatRate } from '@/lib/utils';

export function LiveTicker() {
  const { data: rates } = useLatestRates('USD');

  const items = rates?.map((r) => {
    const usd = r.rates.find((x) => x.currencyCode === 'USD');
    if (!usd) return null;
    const chg = r.changePercent ?? 0;
    const isUp = chg > 0;
    return {
      code: r.bank.shortCode,
      sell: usd.sellingRate,
      chg,
      isUp,
    };
  }).filter(Boolean) ?? [];

  // Duplicate for seamless loop
  const doubled = [...items, ...items];

  if (!items.length) {
    return (
      <div className="bg-[#1B6B45] py-1.5 text-center text-xs text-white/60">
        Loading live rates...
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-[#1B6B45] py-1.5">
      <div className="ticker-animate flex w-max gap-8">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-mono text-[11px] text-white/60">{item!.code}</span>
            <span className="font-mono text-[12px] font-bold text-white">
              {formatRate(item!.sell)}
            </span>
            <span
              className={`font-mono text-[11px] font-bold ${
                item!.isUp ? 'text-green-300' : item!.chg < 0 ? 'text-orange-300' : 'text-white/50'
              }`}
            >
              {item!.isUp ? '▲' : item!.chg < 0 ? '▼' : '—'}
              {Math.abs(item!.chg).toFixed(2)}%
            </span>
            <span className="text-white/20">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
