'use client';

import { useState } from 'react';
import { useLatestRates } from '@/hooks/useRates';
import { RateTable } from '@/components/rates/RateTable';
import { BestRateCards } from '@/components/rates/BestRateCards';
import { CurrencyTabs, InfoStrip } from '@/components/ui/index';
import { CURRENCIES, CURRENCY_FLAGS, CURRENCY_NAMES } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { Download } from 'lucide-react';

export default function RatesPage() {
  const { selectedCurrency, setSelectedCurrency } = useAppStore();
  const { data: rates, isLoading, dataUpdatedAt } = useLatestRates(selectedCurrency);

  const updatedTime = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('en-ET', { hour: '2-digit', minute: '2-digit' })
    : '—';

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Page header */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {CURRENCY_FLAGS[selectedCurrency]} {CURRENCY_NAMES[selectedCurrency]} Exchange Rates
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Buying & selling rates from all 19 Ethiopian banks · Last updated {updatedTime} EAT
          </p>
        </div>
        <a
          href="/api/v1/rates/export.csv"
          className="hidden items-center gap-1.5 rounded-lg border border-[#E0DDD6] bg-white px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 md:flex"
        >
          <Download size={13} /> Export CSV
        </a>
      </div>

      <InfoStrip>
        Rates shown are indicative counter rates. For large transactions, contact banks directly.
        Data refreshes every <strong>3 hours</strong>.
      </InfoStrip>

      <CurrencyTabs
        currencies={CURRENCIES as unknown as string[]}
        selected={selectedCurrency}
        onChange={(c) => setSelectedCurrency(c as any)}
      />

      {rates && <BestRateCards rates={rates} currency={selectedCurrency} />}

      <RateTable
        rates={rates ?? []}
        currency={selectedCurrency}
        loading={isLoading}
      />
    </div>
  );
}
