import { Metadata } from 'next';
import Link from 'next/link';
import { Hero } from '@/components/layout/Hero';

export const metadata: Metadata = {
  title: 'EthioBanks.com — Ethiopian Bank Exchange Rates & ESX Capital Markets',
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Quick-access cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { href: '/rates',    emoji: '💱', title: 'Exchange Rates',   desc: 'USD, EUR, GBP & more from all 19 banks' },
            { href: '/rankings', emoji: '🏆', title: 'Bank Rankings',    desc: 'Daily algorithmic ranking with scores' },
            { href: '/market',   emoji: '📈', title: 'ESX Markets',      desc: 'Ethiopian Securities Exchange live prices' },
            { href: '/services', emoji: '🏦', title: 'Bank Services',    desc: 'LC fees, loan rates, wire transfer costs' },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group rounded-xl border border-[#E0DDD6] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#1B6B45] hover:shadow-md"
            >
              <div className="mb-2 text-3xl">{c.emoji}</div>
              <div className="mb-1 text-sm font-bold text-gray-900 group-hover:text-[#1B6B45]">{c.title}</div>
              <div className="text-xs text-gray-500">{c.desc}</div>
            </Link>
          ))}
        </div>

        {/* Subscription callout */}
        <div className="mt-8 rounded-xl bg-gradient-to-r from-[#0D3A22] to-[#1B6B45] p-6 text-white">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-1 text-lg font-bold">Get Pro Access — ETB 399/month</div>
              <div className="text-sm text-white/70">
                All banks · All currencies · Rate alerts · Historical data · CSV export
              </div>
            </div>
            <Link
              href="/account/upgrade"
              className="inline-block rounded-lg bg-[#C9880A] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#b07809]"
            >
              Upgrade Now →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
