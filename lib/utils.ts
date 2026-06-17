import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatRate(rate: number, decimals = 2): string {
  return rate.toFixed(decimals);
}

export function formatChange(pct: number): string {
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(2)}%`;
}

export function formatVolume(vol: number): string {
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `${(vol / 1_000).toFixed(1)}K`;
  return vol.toString();
}

export function formatETB(amount: number): string {
  return new Intl.NumberFormat('en-ET', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getChangeColor(change: number): string {
  if (change > 0) return 'text-brand-green';
  if (change < 0) return 'text-red-600';
  return 'text-gray-500';
}

export function getBankTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    state_owned: 'State-Owned',
    private: 'Private',
    cooperative: 'Cooperative',
    islamic: 'Islamic (Interest-Free)',
  };
  return labels[type] || type;
}

export function getBankColor(code: string): string {
  const colors: Record<string, string> = {
    CBE: '#003F7D', AWB: '#C41E3A', DSH: '#0070C0',
    BOA: '#7B2D8B', WGB: '#E65100', UNB: '#1B5E20',
    NIB: '#004D40', LIB: '#BF360C', CBO: '#1A237E',
    OIB: '#006064', BRH: '#4A148C', BNA: '#880E4F',
    ABY: '#1B6B45', AIB: '#37474F', DGB: '#6A1B9A',
    ENT: '#AD1457', ZZB: '#2E7D32', HJB: '#558B2F',
    DBE: '#00695C',
  };
  return colors[code] || '#1B6B45';
}

export function timeAgo(date: string | Date): string {
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString();
}

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'CNY'] as const;

export const CURRENCY_FLAGS: Record<string, string> = {
  USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧',
  SAR: '🇸🇦', AED: '🇦🇪', CNY: '🇨🇳',
};

export const CURRENCY_NAMES: Record<string, string> = {
  USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound',
  SAR: 'Saudi Riyal', AED: 'UAE Dirham', CNY: 'Chinese Yuan',
};
