'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.login(form.email, form.password);
      toast.success('Welcome back!');
      router.push('/account');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-2 text-2xl font-bold">
            Ethio<span className="text-[#C9880A]">Banks</span>.com
          </div>
          <p className="text-sm text-gray-500">Sign in to your account</p>
        </div>

        <div className="rounded-2xl border border-[#E0DDD6] bg-white p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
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
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2.5 text-sm outline-none transition focus:border-[#1B6B45] focus:ring-2 focus:ring-[#1B6B45]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1B6B45] py-2.5 text-sm font-semibold text-white transition hover:bg-[#155536] disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link href="/account/register" className="font-medium text-[#1B6B45] hover:underline">
              Create one free
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          By signing in you agree to our terms of service.
        </p>
      </div>
    </div>
  );
}
