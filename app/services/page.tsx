'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { BankLogo } from '@/components/ui/BankLogo';
import { InfoStrip } from '@/components/ui/index';

type Tab = 'lc' | 'loans' | 'wire' | 'digital';

const TABS: { key: Tab; label: string; emoji: string }[] = [
  { key: 'lc',      label: 'Letters of Credit', emoji: '📄' },
  { key: 'loans',   label: 'Loan Rates',         emoji: '🏦' },
  { key: 'wire',    label: 'Wire Transfers',      emoji: '💸' },
  { key: 'digital', label: 'Digital Banking',     emoji: '📱' },
];

function FeeRow({ rank, bankCode, bankName, fees, best }: any) {
  return (
    <div className={`grid grid-cols-[2rem_1fr_repeat(3,8rem)] items-center gap-3 rounded-xl border px-4 py-3 ${
      rank === 0 ? 'border-green-200 bg-green-50' : 'border-[#E0DDD6] bg-white'
    }`}>
      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
        rank === 0 ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-500'
      }`}>{rank + 1}</span>
      <div className="flex items-center gap-2">
        <BankLogo code={bankCode} size={30} />
        <span className="text-sm font-medium text-gray-800">{bankName}</span>
        {rank === 0 && <span className="rounded-full bg-green-600 px-2 py-0.5 text-[10px] font-bold text-white">LOWEST</span>}
      </div>
      {fees.map((f: string, i: number) => (
        <span key={i} className={`font-mono text-right text-sm font-bold ${rank === 0 ? 'text-green-700' : 'text-gray-700'}`}>
          {f}
        </span>
      ))}
    </div>
  );
}

export default function ServicesPage() {
  const [tab, setTab] = useState<Tab>('lc');
  const { data: lcData }   = useQuery({ queryKey: ['services', 'lc'],    queryFn: () => api.getLcComparison() });
  const { data: loanData } = useQuery({ queryKey: ['services', 'loans'], queryFn: () => api.getLoanComparison() });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Bank Service Fee Comparison</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Compare LC charges, loan rates, wire transfer fees, and digital banking costs across all Ethiopian banks
        </p>
      </div>

      <InfoStrip>
        Service charges sourced from published bank tariffs. Verify directly with banks before transacting.
      </InfoStrip>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
              tab === t.key
                ? 'border-[#1B6B45] bg-[#1B6B45] text-white'
                : 'border-[#E0DDD6] bg-white text-gray-600 hover:border-[#1B6B45]'
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {tab === 'lc' && (
        <div>
          <div className="mb-3 grid grid-cols-[2rem_1fr_repeat(3,8rem)] gap-3 px-4 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            <span>#</span><span>Bank</span>
            <span className="text-right">Issuance %</span>
            <span className="text-right">Amendment</span>
            <span className="text-right">SWIFT Fee</span>
          </div>
          <div className="space-y-1.5">
            {(lcData ?? []).map((svc: any, i: number) => (
              <FeeRow key={i} rank={i} bankCode={svc.bank?.shortCode ?? ''} bankName={svc.bank?.name ?? svc.bankId}
                fees={[`${svc.issuancePct ?? svc.feeValue}%`, `USD ${svc.amendment ?? 35}`, `USD ${svc.swift ?? 40}`]}
              />
            ))}
          </div>
        </div>
      )}

      {tab === 'loans' && (
        <div>
          <div className="mb-3 grid grid-cols-[2rem_1fr_repeat(3,8rem)] gap-3 px-4 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            <span>#</span><span>Bank</span>
            <span className="text-right">Personal</span>
            <span className="text-right">Business</span>
            <span className="text-right">Mortgage</span>
          </div>
          <div className="space-y-1.5">
            {(loanData ?? []).map((svc: any, i: number) => (
              <FeeRow key={i} rank={i} bankCode={svc.bank?.shortCode ?? ''} bankName={svc.bank?.name ?? svc.bankId}
                fees={[`${svc.personal ?? svc.feeValue}%`, `${svc.business ?? '--'}%`, `${svc.mortgage ?? '--'}%`]}
              />
            ))}
          </div>
        </div>
      )}

      {(tab === 'wire' || tab === 'digital') && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-3 text-5xl">{TABS.find(t => t.key === tab)?.emoji}</div>
          <div className="mb-2 text-base font-bold text-gray-700">Coming Soon</div>
          <div className="max-w-xs text-sm text-gray-400">
            {tab === 'wire'
              ? 'Wire transfer fee data is being collected from all banks and will be available soon.'
              : 'Digital banking fee comparison is under development.'}
          </div>
        </div>
      )}
    </div>
  );
}
