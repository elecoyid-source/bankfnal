'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Bell, User, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/rates',    label: 'Exchange Rates', badge: null },
  { href: '/rankings', label: 'Rankings',       badge: null },
  { href: '/market',   label: 'ESX Markets',    badge: 'LIVE' },
  { href: '/services', label: 'Bank Services',  badge: null },
  { href: '/banks',    label: 'All Banks',      badge: null },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#0D3A22] text-white shadow-lg">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight">
            Ethio<span className="text-[#C9880A]">Banks</span>
            <span className="text-white">.com</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                pathname.startsWith(l.href)
                  ? 'bg-[#1B6B45] text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              )}
            >
              {l.label}
              {l.badge && (
                <span className="rounded-full bg-[#C9880A] px-1.5 py-0.5 text-[10px] font-bold leading-none">
                  {l.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <Link
            href="/alerts"
            className="hidden rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white md:block"
            title="Rate Alerts"
          >
            <Bell size={18} />
          </Link>
          <Link
            href="/account"
            className="hidden items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white md:flex"
          >
            <User size={15} />
            Account
          </Link>
          <Link
            href="/account/upgrade"
            className="hidden rounded-lg bg-[#C9880A] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#b07809] md:block"
          >
            Upgrade Pro
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0D3A22] px-4 pb-4 md:hidden">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium',
                pathname.startsWith(l.href)
                  ? 'bg-[#1B6B45] text-white'
                  : 'text-white/70'
              )}
            >
              {l.label}
              {l.badge && (
                <span className="rounded-full bg-[#C9880A] px-1.5 py-0.5 text-[10px] font-bold">
                  {l.badge}
                </span>
              )}
            </Link>
          ))}
          <div className="mt-3 flex gap-2">
            <Link href="/account" onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-lg border border-white/20 py-2 text-center text-sm text-white/80">
              Account
            </Link>
            <Link href="/account/upgrade" onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-lg bg-[#C9880A] py-2 text-center text-sm font-semibold text-white">
              Upgrade Pro
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
