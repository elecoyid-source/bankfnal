'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Check } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await api.register(form.email, form.password, form.name);
      toast.success('Account created! Welcome to EthioBanks.');
      router.push('/account');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-2 text-2xl font-bold">
            Ethio<span className="text-[#C9880A]">Banks</span>.com
          </div>
          <p className="text-sm text-gray-500">Create your free account</p>
        </div>

        {/* Free plan benefits */}
        <div className="mb-6 rounded-xl border border-[#E0DDD6] bg-[#F7F5F0] p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Free plan includes</p>
          {['Top 5 banks daily rates', 'USD exchange rates', 'Email rate alerts', 'Bank comparison'].map(f => (
            <div key={f} className="flex items-center gap-2 py-0.5 text-sm text-gray-700">
              <Check size={13} className="text-[#1B6B45]" /> {f}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E0DDD6] bg-white p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Abebe Girma"
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2.5 text-sm outline-none transition focus:border-[#1B6B45] focus:ring-2 focus:ring-[#1B6B45]/10"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2.5 text-sm outline-none transition focus:border-[#1B6B45] focus:ring-2 focus:ring-[#1B6B45]/10"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Min 8 characters"
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2.5 text-sm outline-none transition focus:border-[#1B6B45] focus:ring-2 focus:ring-[#1B6B45]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1B6B45] py-2.5 text-sm font-semibold text-white transition hover:bg-[#155536] disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create Free Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/account/login" className="font-medium text-[#1B6B45] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
