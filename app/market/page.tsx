'use client';

import { useSecurities, useMarketMovers, useBonds } from '@/hooks/useRates';
import { Change, InfoStrip, Skeleton } from '@/components/ui/index';
import Link from 'next/link';

function SecurityCard({ s }: { s: any }) {
  const chg = parseFloat(s.changePct ?? 0);
  return (
    <Link
      href={`/market/${s.ticker}`}
      className="rounded-xl border border-[#E0DDD6] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#0D4F8C] hover:shadow-md"
    >
      <div className="mb-1 flex items-start justify-between">
        <span className="font-mono text-sm font-bold text-[#0D4F8C]">{s.ticker}</span>
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] text-blue-600">{s.sector}</span>
      </div>
      <div className="mb-2 text-xs text-gray-500 truncate">{s.companyName}</div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-lg font-bold text-gray-900">
          ETB {parseFloat(s.closePrice ?? s.lastPrice ?? 0).toFixed(2)}
        </span>
        <Change value={chg} />
      </div>
      <div className="mt-2 flex gap-3 text-[11px] text-gray-400">
        <span>Vol: {parseInt(s.volume ?? 0).toLocaleString()}</span>
        <span>H: {parseFloat(s.highPrice ?? s.high ?? 0).toFixed(2)}</span>
        <span>L: {parseFloat(s.lowPrice ?? s.low ?? 0).toFixed(2)}</span>
      </div>
    </Link>
  );
}

export default function MarketPage() {
  const { data: securities, isLoading } = useSecurities();
  const { data: movers } = useMarketMovers();
  const { data: bonds } = useBonds();

  const equities = securities?.filter((s: any) => s.instrumentType === 'equity') ?? [];
  const gainers = [...(movers?.gainers ?? [])].slice(0, 3);
  const losers  = [...(movers?.losers  ?? [])].slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">ESX Capital Markets</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Ethiopian Securities Exchange · Market hours: 9:00 AM – 3:00 PM EAT · Mon–Fri
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/market/bonds" className="rounded-lg border border-[#E0DDD6] px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
            Bonds
          </Link>
          <Link href="/market/ipos" className="rounded-lg border border-[#E0DDD6] px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
            IPO Tracker
          </Link>
        </div>
      </div>

      <InfoStrip>
        ESX data is updated after market close (3:00 PM EAT). Real-time streaming available on Pro plan.
      </InfoStrip>

      {/* Movers */}
      {(gainers.length > 0 || losers.length > 0) && (
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-green-200 bg-white p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-green-700">▲ Top Gainers</div>
            {gainers.map((s: any) => (
              <div key={s.ticker} className="flex items-center justify-between border-b border-gray-50 py-2 last:border-0">
                <span className="font-mono text-sm font-bold text-[#0D4F8C]">{s.ticker}</span>
                <span className="font-mono text-sm font-bold text-green-600">+{Math.abs(parseFloat(s.changePct ?? 0)).toFixed(2)}%</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-red-200 bg-white p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-red-700">▼ Top Losers</div>
            {losers.map((s: any) => (
              <div key={s.ticker} className="flex items-center justify-between border-b border-gray-50 py-2 last:border-0">
                <span className="font-mono text-sm font-bold text-[#0D4F8C]">{s.ticker}</span>
                <span className="font-mono text-sm font-bold text-red-600">{parseFloat(s.changePct ?? 0).toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Securities grid */}
      <h2 className="mb-3 text-sm font-bold text-gray-700 uppercase tracking-wide">Equities</h2>
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[#E0DDD6] bg-white p-4">
              <Skeleton className="mb-2 h-4 w-20" />
              <Skeleton className="mb-3 h-3 w-full" />
              <Skeleton className="h-6 w-28" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {equities.map((s: any) => <SecurityCard key={s.ticker} s={s} />)}
        </div>
      )}

      {/* Bonds preview */}
      {bonds && bonds.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-gray-700">Government Bonds</h2>
            <Link href="/market/bonds" className="text-xs text-[#1B6B45] hover:underline">View all →</Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                  <th className="px-4 py-3 text-left">Instrument</th>
                  <th className="px-4 py-3 text-right">Yield</th>
                  <th className="px-4 py-3 text-right">Coupon</th>
                  <th className="px-4 py-3 text-right">Maturity</th>
                </tr>
              </thead>
              <tbody>
                {bonds.slice(0, 5).map((b: any, i: number) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{b.name}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-amber-600">{b.yield}%</td>
                    <td className="px-4 py-3 text-right font-mono text-gray-600">{b.coupon}%</td>
                    <td className="px-4 py-3 text-right text-gray-500">{b.maturity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
