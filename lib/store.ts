import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Currency, User } from '@/types';

interface AppState {
  // Currency selection
  selectedCurrency: Currency;
  setSelectedCurrency: (c: Currency) => void;

  // User
  user: User | null;
  setUser: (u: User | null) => void;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;

  // Refresh tracking
  lastRefreshed: string | null;
  setLastRefreshed: (t: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedCurrency: 'USD',
      setSelectedCurrency: (c) => set({ selectedCurrency: c }),

      user: null,
      setUser: (u) => set({ user: u }),

      sidebarOpen: false,
      setSidebarOpen: (v) => set({ sidebarOpen: v }),

      lastRefreshed: null,
      setLastRefreshed: (t) => set({ lastRefreshed: t }),
    }),
    {
      name: 'ethiobanks-store',
      partialize: (s) => ({ selectedCurrency: s.selectedCurrency }),
    }
  )
);
