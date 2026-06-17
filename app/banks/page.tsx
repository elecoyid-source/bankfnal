'use client';

import { useBanks } from '@/hooks/useRates';
import { BankLogo } from '@/components/ui/BankLogo';
import { Badge, Skeleton } from '@/components/ui/index';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

const TYPE_LABELS: Record<string, string> = {
  state_owned: 'State-Owned',
  private: 'Private',
  cooperative: 'Cooperative',
  islamic: 'Islamic',
};

const TYPE_COLORS: Record<string, 'blue' | 'default' | 'gold' | 'success'> = {
  state_owned: 'blue',
  private: 'default',
  cooperative: 'gold',
  islamic: 'success',
};

export default function BanksPage() {
  const { data: banks, isLoading } = useBanks();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">All Ethiopian Banks</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          19 commercial banks tracked · Click a bank to view its rates and services
        </p>
      </div>

      {/* Type filter summary */}
      <div className="mb-5 flex flex-wrap gap-2">
        {Object.entries(TYPE_LABELS).map(([k, v]) => (
          <span key={k} className="rounded-full border border-[#E0DDD6] bg-white px-3 py-1 text-xs text-gray-600">
            {v}: {banks?.filter((b: any) => b.bankType === k).length ?? '—'}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[#E0DDD6] bg-white p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="mb-1.5 h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              </div>
            ))
          : banks?.map((bank: any) => (
              <Link
                key={bank.id}
                href={`/banks/${bank.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-[#E0DDD6] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#1B6B45] hover:shadow-md"
              >
                <BankLogo code={bank.shortCode} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-gray-900 group-hover:text-[#1B6B45]">
                      {bank.name}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant={TYPE_COLORS[bank.bankType] ?? 'default'}>
                      {TYPE_LABELS[bank.bankType] ?? bank.bankType}
                    </Badge>
                    <span className="font-mono text-[11px] text-gray-400">{bank.shortCode}</span>
                  </div>
                </div>
                <ExternalLink size={14} className="flex-shrink-0 text-gray-300 group-hover:text-[#1B6B45]" />
              </Link>
            ))}
      </div>
    </div>
  );
}
