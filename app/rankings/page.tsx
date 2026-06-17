'use client';

import { useRankings } from '@/hooks/useRates';
import { BankLogo } from '@/components/ui/BankLogo';
import { Skeleton, InfoStrip } from '@/components/ui/index';

function ScoreBar({ value, color = '#1B6B45' }: { value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 rounded-full bg-gray-100">
        <div className="h-full rounded-full transition-all" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="w-8 font-mono text-xs text-gray-500">{value.toFixed(0)}</span>
    </div>
  );
}

export default function RankingsPage() {
  const { data: rankings, isLoading } = useRankings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Daily Bank Rankings</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Algorithmic scoring updated daily · Rate 35% · Spread 20% · Services 20% · Digital 15% · Reviews 10%
        </p>
      </div>

      <InfoStrip>
        Rankings are computed daily after 9:00 AM EAT once all bank rates are ingested.
      </InfoStrip>

      {/* Legend */}
      <div className="mb-4 flex flex-wrap gap-4">
        {[
          { label: 'Rate Score', color: '#1B6B45' },
          { label: 'Spread Score', color: '#C9880A' },
          { label: 'Service Score', color: '#0D4F8C' },
          { label: 'Digital Score', color: '#7B2D8B' },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: l.color }} />
            {l.label}
          </span>
        ))}
      </div>

      {/* Table header */}
      <div className="mb-2 grid grid-cols-[2.5rem_1fr_repeat(4,7rem)_5rem_4rem] gap-2 px-4 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        <span>#</span>
        <span>Bank</span>
        <span>Rate</span>
        <span>Spread</span>
        <span>Services</span>
        <span>Digital</span>
        <span className="text-right">Overall</span>
        <span className="text-right">Reviews</span>
      </div>

      <div className="space-y-1.5">
        {isLoading
          ? Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[#E0DDD6] bg-white p-4">
                <Skeleton className="h-4 w-full" />
              </div>
            ))
          : rankings?.map((r, i) => (
              <div
                key={r.bank.id}
                className="grid grid-cols-[2.5rem_1fr_repeat(4,7rem)_5rem_4rem] items-center gap-2 rounded-xl border border-[#E0DDD6] bg-white px-4 py-3"
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  i === 0 ? 'bg-[#C9880A] text-white' :
                  i === 1 ? 'bg-gray-400 text-white' :
                  i === 2 ? 'bg-amber-700 text-white' : 'bg-gray-100 text-gray-500'
                }`}>{i + 1}</div>

                <div className="flex min-w-0 items-center gap-3">
                  <BankLogo code={r.bank.shortCode} size={36} />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-900">{r.bank.name}</div>
                    <div className="text-xs text-gray-400">{r.bank.bankType.replace('_', ' ')}</div>
                  </div>
                </div>

                <ScoreBar value={r.rateScore}    color="#1B6B45" />
                <ScoreBar value={r.spreadScore}  color="#C9880A" />
                <ScoreBar value={r.serviceScore} color="#0D4F8C" />
                <ScoreBar value={r.digitalScore} color="#7B2D8B" />

                <div className={`font-mono text-right text-base font-bold ${
                  r.overallScore >= 75 ? 'text-green-600' :
                  r.overallScore >= 55 ? 'text-amber-600' : 'text-red-500'
                }`}>
                  {r.overallScore.toFixed(1)}
                </div>

                <div className="text-right text-xs text-amber-500 font-mono">
                  ★ {r.reviewScore.toFixed(1)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
