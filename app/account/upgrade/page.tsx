'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Check, Zap } from 'lucide-react';
import { toast } from 'sonner';

const PLANS = [
  {
    tier: 'free',
    name: 'Free',
    price: 'ETB 0',
    period: 'forever',
    color: 'border-gray-200',
    features: [
      'Top 5 banks only',
      'USD rates only',
      'Daily rates (no history)',
      'No alerts',
      'No export',
    ],
    cta: 'Current Plan',
    disabled: true,
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: 'ETB 399',
    period: '/month',
    color: 'border-[#1B6B45]',
    highlight: true,
    features: [
      'All 19 banks',
      'All currencies (USD, EUR, GBP, SAR, AED, CNY)',
      '30-day rate history',
      'Email & Telegram alerts',
      'CSV & PDF export',
      'Portfolio tracker',
    ],
    cta: 'Upgrade to Pro',
    disabled: false,
  },
  {
    tier: 'business',
    name: 'Business',
    price: 'ETB 2,500',
    period: '/month',
    color: 'border-[#0D4F8C]',
    features: [
      'Everything in Pro',
      'API access (1,000 req/day)',
      'Bulk CSV export',
      'Priority support',
      'Bank comparison reports',
      'ESX market data',
    ],
    cta: 'Upgrade to Business',
    disabled: false,
  },
  {
    tier: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    color: 'border-[#C9880A]',
    features: [
      'White-label data feed',
      'Unlimited API calls',
      'SLA guarantee (99.9%)',
      'Dedicated support',
      'Custom integrations',
      'On-premise option',
    ],
    cta: 'Contact Sales',
    disabled: false,
  },
];

export default function UpgradePage() {
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const checkoutMutation = useMutation({
    mutationFn: (tier: string) => api.createCheckout(tier),
    onSuccess: (data) => {
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
    },
    onError: () => toast.error('Failed to start checkout. Please try again.'),
    onSettled: () => setLoadingTier(null),
  });

  const handleUpgrade = (tier: string) => {
    if (tier === 'enterprise') {
      window.location.href = 'mailto:enterprise@ethiobanks.com';
      return;
    }
    setLoadingTier(tier);
    checkoutMutation.mutate(tier);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-10 text-center">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B6B45]/10 px-3 py-1 text-xs font-semibold text-[#1B6B45]">
          <Zap size={12} /> Upgrade Your Access
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Choose Your Plan</h1>
        <p className="mt-2 text-gray-500">
          All plans include our core exchange rate data. Upgrade for more banks, currencies, and features.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div
            key={plan.tier}
            className={`relative flex flex-col rounded-2xl border-2 bg-white p-6 ${plan.color} ${
              plan.highlight ? 'shadow-lg shadow-green-100' : ''
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#1B6B45] px-3 py-1 text-[11px] font-bold text-white">
                MOST POPULAR
              </div>
            )}
            <div className="mb-4">
              <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">{plan.name}</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-mono text-2xl font-bold text-gray-900">{plan.price}</span>
                <span className="text-sm text-gray-400">{plan.period}</span>
              </div>
            </div>

            <ul className="mb-6 flex-1 space-y-2.5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                  <Check size={14} className="mt-0.5 flex-shrink-0 text-[#1B6B45]" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => !plan.disabled && handleUpgrade(plan.tier)}
              disabled={plan.disabled || loadingTier === plan.tier}
              className={`w-full rounded-lg py-2.5 text-sm font-bold transition-all ${
                plan.disabled
                  ? 'cursor-default bg-gray-100 text-gray-400'
                  : plan.highlight
                  ? 'bg-[#1B6B45] text-white hover:bg-[#155536]'
                  : plan.tier === 'enterprise'
                  ? 'border border-[#C9880A] text-[#C9880A] hover:bg-amber-50'
                  : 'border border-[#0D4F8C] text-[#0D4F8C] hover:bg-blue-50'
              }`}
            >
              {loadingTier === plan.tier ? 'Loading…' : plan.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-[#E0DDD6] bg-white p-6 text-sm text-gray-500">
        <strong className="text-gray-700">Payment:</strong> Payments processed securely via{' '}
        <a href="https://chapa.co" className="text-[#1B6B45] underline">Chapa</a> (TeleBirr, CBE Birr, bank transfer, cards).
        Subscriptions auto-renew monthly. Cancel anytime with 3-day grace period.
      </div>
    </div>
  );
}
