'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { BankLogo } from '@/components/ui/BankLogo';
import { Badge, Change, Skeleton } from '@/components/ui/index';
import { CURRENCIES, getBankTypeLabel } from '@/lib/utils';
import { ExternalLink, Globe } from 'lucide-react';

export default function BankPage({ params }: { params: { slug: string } }) {
  const { data: bank, isLoading: bankLoading } = useQuery({
    queryKey: ['bank', params.slug],
    queryFn: () => api.getBank(params.slug),
  });

  const { data: rates } = useQuery({
    queryKey: ['rates', 'bank', params.slug],
    queryFn: () => api.getLatestRates('USD', params.slug),
    enabled: !!bank,
  });

  const { data: services } = useQuery({
    queryKey: ['bank', params.slug, 'services'],
    queryFn: () => api.getBankServices(params.slug),
    enabled: !!bank,
  });

  if (bankLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="mb-4 h-20 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!bank) {
    return <div className="py-20 text-center text-gray-400">Bank not found</div>;
  }

  const allRates = rates?.flatMap(r => r.rates) ?? [];
  const todayRates = CURRENCIES.map(cur => {
    const r = rates?.find(x => x.rates.some((c: any) => c.currencyCode === cur));
    const curRate = r?.rates.find((c: any) => c.currencyCode === cur);
    return curRate ? { currency: cur, ...curRate } : null;
  }).filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Bank header */}
      <div className="mb-6 flex items-start gap-5 rounded-2xl border border-[#E0DDD6] bg-white p-6">
        <BankLogo code={bank.shortCode} size={56} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900">{bank.name}</h1>
            <Badge variant={bank.bankType === 'state_owned' ? 'blue' : bank.bankType === 'islamic' ? 'success' : 'default'}>
              {getBankTypeLabel(bank.bankType)}
            </Badge>
          </div>
          <div className="mt-1 font-mono text-sm text-gray-400">{bank.shortCode}</div>
          {bank.websiteUrl && (
            <a href={bank.websiteUrl} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#1B6B45] hover:underline">
              <Globe size={12} /> {bank.websiteUrl.replace(/^https?:\/\//, '')}
              <ExternalLink size={10} />
            </a>
          )}
        </div>
      </div>

      {/* Today's rates */}
      <div className="mb-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">Today's Exchange Rates</h2>
        <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                <th className="px-4 py-3 text-left">Currency</th>
                <th className="px-4 py-3 text-right text-green-700">Buy (ETB)</th>
                <th className="px-4 py-3 text-right text-red-700">Sell (ETB)</th>
                <th className="px-4 py-3 text-right">Mid Rate</th>
                <th className="px-4 py-3 text-right">Spread</th>
              </tr>
            </thead>
            <tbody>
              {todayRates.length > 0 ? todayRates.map((r: any) => (
                <tr key={r.currency} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{r.currency}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-green-700">{Number(r.buyingRate).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-700">{Number(r.sellingRate).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-500">{Number(r.midRate).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400">{Number(r.spread).toFixed(4)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">
                    No rates available for today
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Service fees */}
      {services && services.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">Service Fees</h2>
          <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                  <th className="px-4 py-3 text-left">Service</th>
                  <th className="px-4 py-3 text-right">Fee</th>
                  <th className="px-4 py-3 text-right">Unit</th>
                  <th className="px-4 py-3 text-left">Description</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s: any, i: number) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium capitalize">{s.serviceType.replace(/_/g,' ')}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#1B6B45]">{Number(s.feeValue).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{s.feeUnit}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{s.description}</td>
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
