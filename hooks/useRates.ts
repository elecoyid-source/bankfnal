'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Currency } from '@/types';

const THREE_HOURS = 3 * 60 * 60 * 1000;

export function useLatestRates(currency: Currency = 'USD') {
  return useQuery({
    queryKey: ['rates', 'latest', currency],
    queryFn: () => api.getLatestRates(currency),
    staleTime: THREE_HOURS,
    refetchInterval: THREE_HOURS,
    refetchIntervalInBackground: true,
  });
}

export function useBestRates() {
  return useQuery({
    queryKey: ['rates', 'best'],
    queryFn: () => api.getBestRates(),
    staleTime: THREE_HOURS,
    refetchInterval: THREE_HOURS,
  });
}

export function useRateHistory(bankSlug: string, currency: Currency, from?: string, to?: string) {
  return useQuery({
    queryKey: ['rates', 'history', bankSlug, currency, from, to],
    queryFn: () => api.getRateHistory(bankSlug, currency, from, to),
    enabled: !!bankSlug && !!currency,
    staleTime: THREE_HOURS,
  });
}

export function useRankings() {
  return useQuery({
    queryKey: ['rankings'],
    queryFn: () => api.getRankings(),
    staleTime: THREE_HOURS,
    refetchInterval: THREE_HOURS,
  });
}

export function useBanks() {
  return useQuery({
    queryKey: ['banks'],
    queryFn: () => api.getBanks(),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useMarketMovers() {
  return useQuery({
    queryKey: ['market', 'movers'],
    queryFn: () => api.getMarketMovers(),
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  });
}

export function useSecurities() {
  return useQuery({
    queryKey: ['market', 'securities'],
    queryFn: () => api.getSecurities(),
    staleTime: 30 * 60 * 1000,
  });
}

export function useBonds() {
  return useQuery({
    queryKey: ['market', 'bonds'],
    queryFn: () => api.getBonds(),
    staleTime: 60 * 60 * 1000,
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: ['alerts'],
    queryFn: () => api.getAlerts(),
  });
}
