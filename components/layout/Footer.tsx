import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#0D3A22] text-white/50">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <div className="mb-3 text-base font-bold text-white">
              Ethio<span className="text-[#C9880A]">Banks</span>.com
            </div>
            <p className="text-xs leading-relaxed">
              Ethiopian banking intelligence platform. Real-time exchange rates, ESX market data, and fee comparisons.
            </p>
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/70">Exchange Rates</div>
            <ul className="space-y-1.5 text-xs">
              {['USD Rates', 'EUR Rates', 'GBP Rates', 'Best Rates Today', 'Historical Rates'].map((l) => (
                <li key={l}><Link href="/rates" className="hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/70">Capital Markets</div>
            <ul className="space-y-1.5 text-xs">
              {['ESX Stock Prices', 'Government Bonds', 'Corporate Bonds', 'IPO Tracker', 'Market Indices'].map((l) => (
                <li key={l}><Link href="/market" className="hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/70">Platform</div>
            <ul className="space-y-1.5 text-xs">
              {['Bank Rankings', 'Service Comparison', 'Rate Alerts', 'API Access', 'Pricing'].map((l) => (
                <li key={l}><Link href="/account/upgrade" className="hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs">
          <p className="mb-1">
            ⚠️ Rates are for informational purposes only. Not official NBE rates. Verify directly with banks before transacting.
          </p>
          <p>© {new Date().getFullYear()} EthioBanks.com · All rights reserved · Addis Ababa, Ethiopia</p>
        </div>
      </div>
    </footer>
  );
}
