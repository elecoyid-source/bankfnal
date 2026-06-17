'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// ── Badge ─────────────────────────────────────────────────────────
export function Badge({ children, variant = 'default', className }: {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'gold' | 'blue';
  className?: string;
}) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold',
      variant === 'success' && 'bg-green-100 text-green-700',
      variant === 'danger'  && 'bg-red-100 text-red-700',
      variant === 'gold'    && 'bg-amber-100 text-amber-700',
      variant === 'blue'    && 'bg-blue-100 text-blue-700',
      variant === 'default' && 'bg-gray-100 text-gray-600',
      className,
    )}>
      {children}
    </span>
  );
}

// ── Button ────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, className, ...props }: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  className?: string;
  [k: string]: unknown;
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all disabled:opacity-50',
        variant === 'primary'   && 'bg-[#1B6B45] text-white hover:bg-[#155536]',
        variant === 'secondary' && 'border border-[#E0DDD6] bg-white text-gray-700 hover:bg-gray-50',
        variant === 'ghost'     && 'text-gray-600 hover:bg-gray-100',
        variant === 'danger'    && 'bg-red-600 text-white hover:bg-red-700',
        size === 'sm' && 'px-3 py-1.5 text-xs',
        size === 'md' && 'px-4 py-2 text-sm',
        size === 'lg' && 'px-6 py-3 text-base',
        className,
      )}
      disabled={loading}
      {...props}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

// ── Card ──────────────────────────────────────────────────────────
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-xl border border-[#E0DDD6] bg-white', className)}>
      {children}
    </div>
  );
}

// ── Loading Skeleton ──────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}

// ── Section Header ────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action }: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between">
      <div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ── Change Display ────────────────────────────────────────────────
export function Change({ value, showSign = true }: { value: number; showSign?: boolean }) {
  const isUp = value > 0;
  const isDown = value < 0;
  return (
    <span className={cn(
      'font-mono text-xs font-bold',
      isUp && 'text-green-600',
      isDown && 'text-red-600',
      !isUp && !isDown && 'text-gray-400',
    )}>
      {showSign && (isUp ? '▲ ' : isDown ? '▼ ' : '')}
      {Math.abs(value).toFixed(2)}%
    </span>
  );
}

// ── Alert Info Strip ──────────────────────────────────────────────
export function InfoStrip({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
      <span>ℹ️</span>
      {children}
    </div>
  );
}

// ── Currency Tabs ─────────────────────────────────────────────────
export function CurrencyTabs({ currencies, selected, onChange }: {
  currencies: string[];
  selected: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {currencies.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={cn(
            'rounded-full border px-4 py-1.5 text-sm font-medium transition-all',
            c === selected
              ? 'border-[#1B6B45] bg-[#1B6B45] text-white'
              : 'border-[#E0DDD6] bg-white text-gray-600 hover:border-[#1B6B45] hover:text-[#1B6B45]',
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────
export function StatCard({ label, value, sub, accent }: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className={cn('rounded-xl p-4', accent ? 'bg-[#1B6B45] text-white' : 'border border-[#E0DDD6] bg-white')}>
      <div className={cn('font-mono text-2xl font-bold', accent ? 'text-[#C9880A]' : 'text-gray-900')}>{value}</div>
      <div className={cn('mt-1 text-xs font-medium', accent ? 'text-white/70' : 'text-gray-500')}>{label}</div>
      {sub && <div className={cn('mt-1 text-xs', accent ? 'text-white/50' : 'text-gray-400')}>{sub}</div>}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────
export function EmptyState({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-3 text-4xl">{icon}</div>
      <div className="mb-1 text-sm font-semibold text-gray-700">{title}</div>
      <div className="text-xs text-gray-400">{desc}</div>
    </div>
  );
}
