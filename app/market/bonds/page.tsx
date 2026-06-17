'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/index';
import Link from 'next/link';

export default function BondsPage() {
  const { data: bonds, isLoading } = useQuery({
    queryKey: ['market', 'bonds'],
    queryFn: () => api.getBonds(),
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-2">
        <Link href="/market" className="text-xs text-gray-400 hover:text-[#1B6B45]">← ESX Markets</Link>
      </div>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Bond Market</h1>
        <p className="mt-0.5 text-sm text-gray-500">Government and corporate bonds listed on ESX</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 w-full"/>)}</div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                <th className="px-4 py-3 text-left">Instrument</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Coupon</th>
                <th className="px-4 py-3 text-right">Yield</th>
                <th className="px-4 py-3 text-right">Face Value</th>
                <th className="px-4 py-3 text-right">Maturity</th>
              </tr>
            </thead>
            <tbody>
              {bonds?.map((b: any) => (
                <tr key={b.ticker} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-[#0D4F8C]">{b.ticker}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{b.name}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 capitalize">
                      {(b.instrumentType||'').replace(/_/g,' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-gray-700">
                    {b.coupon ? `${b.coupon}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[#C9880A]">
                    {b.yield ? `${b.yield}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-600">
                    ETB {(b.faceValue||1000).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {b.maturity || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
