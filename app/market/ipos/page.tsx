'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function IposPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['market', 'ipos'],
    queryFn: () => api.getIpos(),
  });

  const upcoming = data?.upcoming ?? [];
  const recent   = data?.recent   ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-2">
        <Link href="/market" className="text-xs text-gray-400 hover:text-[#1B6B45]">← ESX Markets</Link>
      </div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">IPO Tracker</h1>
        <p className="mt-0.5 text-sm text-gray-500">Upcoming and recent Ethiopian Securities Exchange listings</p>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-gray-400 text-sm">Loading IPO data…</div>
      ) : (
        <>
          <section className="mb-8">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">
              🚀 Upcoming IPOs ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E0DDD6] p-8 text-center text-sm text-gray-400">
                No upcoming IPOs announced at this time
              </div>
            ) : (
              <div className="space-y-2">
                {upcoming.map((s: any) => (
                  <div key={s.ticker} className="flex items-center justify-between rounded-xl border border-[#E0DDD6] bg-white px-4 py-3">
                    <div>
                      <span className="font-mono font-bold text-[#0D4F8C]">{s.ticker}</span>
                      <span className="ml-2 text-sm text-gray-700">{s.companyName}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Lists {s.listedDate ? new Date(s.listedDate).toLocaleDateString('en-ET',{day:'numeric',month:'long',year:'numeric'}) : 'TBD'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">
              📋 Recent Listings ({recent.length})
            </h2>
            {recent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E0DDD6] p-8 text-center text-sm text-gray-400">
                No recent listings in the past 90 days
              </div>
            ) : (
              <div className="space-y-2">
                {recent.map((s: any) => (
                  <Link key={s.ticker} href={`/market/${s.ticker}`}
                    className="flex items-center justify-between rounded-xl border border-[#E0DDD6] bg-white px-4 py-3 hover:border-[#0D4F8C]">
                    <div>
                      <span className="font-mono font-bold text-[#0D4F8C]">{s.ticker}</span>
                      <span className="ml-2 text-sm text-gray-700">{s.companyName}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Listed {s.listedDate ? new Date(s.listedDate).toLocaleDateString('en-ET',{day:'numeric',month:'short',year:'numeric'}) : '—'}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
