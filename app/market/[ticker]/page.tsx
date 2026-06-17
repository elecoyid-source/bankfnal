'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Change, Skeleton } from '@/components/ui/index';
import Link from 'next/link';

export default function SecurityPage({ params }: { params: { ticker: string } }) {
  const ticker = params.ticker.toUpperCase();

  const { data, isLoading } = useQuery({
    queryKey: ['market', 'prices', ticker],
    queryFn: () => api.getMarketPrices(ticker, 30),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const security = data?.security;
  const prices   = data?.prices ?? [];
  const latest   = prices[prices.length - 1];

  if (!security) {
    return (
      <div className="py-20 text-center">
        <div className="mb-2 text-gray-400">Security not found</div>
        <Link href="/market" className="text-sm text-[#1B6B45] hover:underline">← Back to markets</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-2">
        <Link href="/market" className="text-xs text-gray-400 hover:text-[#1B6B45]">← ESX Markets</Link>
      </div>

      {/* Header */}
      <div className="mb-6 rounded-2xl border border-[#E0DDD6] bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-xl font-bold text-[#0D4F8C]">{security.ticker}</div>
            <div className="mt-0.5 text-base font-semibold text-gray-800">{security.companyName}</div>
            <div className="mt-1 text-xs text-gray-400">{security.sector} · {security.instrumentType.replace(/_/g,' ')}</div>
          </div>
          {latest && (
            <div className="text-right">
              <div className="font-mono text-3xl font-bold text-gray-900">
                ETB {Number(latest.close).toFixed(2)}
              </div>
              <div className="mt-1">
                <Change value={Number(latest.changePct)} />
              </div>
              <div className="mt-1 text-xs text-gray-400">
                Vol: {Number(latest.volume).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        {latest && (
          <div className="mt-4 grid grid-cols-4 gap-3 border-t border-gray-50 pt-4">
            {[
              { label: 'Open',   value: `ETB ${Number(latest.open).toFixed(2)}`  },
              { label: 'High',   value: `ETB ${Number(latest.high).toFixed(2)}`  },
              { label: 'Low',    value: `ETB ${Number(latest.low).toFixed(2)}`   },
              { label: 'Turnover', value: `ETB ${Number(latest.turnover).toLocaleString()}` },
            ].map(s => (
              <div key={s.label}>
                <div className="text-[11px] uppercase tracking-wide text-gray-400">{s.label}</div>
                <div className="font-mono text-sm font-bold text-gray-700">{s.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price history table */}
      <div>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">
          30-Day Price History
        </h2>
        <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Open</th>
                <th className="px-4 py-3 text-right">High</th>
                <th className="px-4 py-3 text-right">Low</th>
                <th className="px-4 py-3 text-right">Close</th>
                <th className="px-4 py-3 text-right">Change</th>
                <th className="px-4 py-3 text-right">Volume</th>
              </tr>
            </thead>
            <tbody>
              {[...prices].reverse().map((p: any, i: number) => (
                <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-gray-500">{new Date(p.date).toLocaleDateString('en-ET',{month:'short',day:'numeric'})}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{Number(p.open).toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-green-600">{Number(p.high).toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-red-500">{Number(p.low).toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold">{Number(p.close).toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right"><Change value={Number(p.changePct)} /></td>
                  <td className="px-4 py-2.5 text-right font-mono text-gray-400">{Number(p.volume).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
