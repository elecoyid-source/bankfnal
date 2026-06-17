'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { User } from '@/types';
import Link from 'next/link';
import { User as UserIcon, Bell, CreditCard, LogOut } from 'lucide-react';

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProfile()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20 text-gray-400 text-sm">Loading…</div>;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <UserIcon size={48} className="mx-auto mb-4 text-gray-200" />
        <h1 className="mb-2 text-lg font-bold text-gray-800">Sign in to your account</h1>
        <p className="mb-6 text-sm text-gray-500">Access your alerts, portfolio, and subscription settings.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/account/login"
            className="rounded-lg bg-[#1B6B45] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#155536]">
            Sign In
          </Link>
          <Link href="/account/register"
            className="rounded-lg border border-[#E0DDD6] px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-xl font-bold text-gray-900">My Account</h1>

      {/* Profile card */}
      <div className="mb-4 rounded-xl border border-[#E0DDD6] bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1B6B45] text-xl font-bold text-white">
            {user.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div>
            <div className="text-base font-bold text-gray-900">{user.name}</div>
            <div className="text-sm text-gray-500">{user.email}</div>
            <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
              user.tier === 'pro' ? 'bg-green-100 text-green-700' :
              user.tier === 'business' ? 'bg-blue-100 text-blue-700' :
              user.tier === 'enterprise' ? 'bg-amber-100 text-amber-700' :
              'bg-gray-100 text-gray-500'
            }`}>{user.tier}</span>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { href: '/alerts', icon: Bell, label: 'Rate Alerts', desc: 'Manage your price notifications' },
          { href: '/account/upgrade', icon: CreditCard, label: 'Subscription', desc: 'View & manage your plan' },
        ].map((item) => (
          <Link key={item.href} href={item.href}
            className="flex items-center gap-3 rounded-xl border border-[#E0DDD6] bg-white p-4 hover:border-[#1B6B45]">
            <item.icon size={20} className="text-[#1B6B45]" />
            <div>
              <div className="text-sm font-semibold text-gray-800">{item.label}</div>
              <div className="text-xs text-gray-400">{item.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <button
        onClick={() => { localStorage.removeItem('access_token'); window.location.href = '/'; }}
        className="mt-6 flex items-center gap-2 text-sm text-red-500 hover:text-red-700"
      >
        <LogOut size={14} /> Sign out
      </button>
    </div>
  );
}
