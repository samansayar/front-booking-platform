import { create } from "zustand";

export type DashboardStats = {
  todayBookings: number;
  upcomingBookings: number;
  activeSalons: number;
  capacityPercent: number | null;
  lastFetchedAt: number | null;
};

type StatsState = {
  stats: DashboardStats;
  setStats: (stats: Partial<DashboardStats>) => void;
  setTodayBookings: (n: number) => void;
  setUpcomingBookings: (n: number) => void;
  setActiveSalons: (n: number) => void;
  setCapacityPercent: (n: number | null) => void;
  markFetched: () => void;
  clearStats: () => void;
};

const initialStats: DashboardStats = {
  todayBookings: 0,
  upcomingBookings: 0,
  activeSalons: 0,
  capacityPercent: null,
  lastFetchedAt: null,
};

export const useStatsStore = create<StatsState>((set) => ({
  stats: initialStats,
  setStats: (partial) =>
    set((state) => ({
      stats: { ...state.stats, ...partial },
    })),
  setTodayBookings: (todayBookings) =>
    set((state) => ({ stats: { ...state.stats, todayBookings } })),
  setUpcomingBookings: (upcomingBookings) =>
    set((state) => ({ stats: { ...state.stats, upcomingBookings } })),
  setActiveSalons: (activeSalons) =>
    set((state) => ({ stats: { ...state.stats, activeSalons } })),
  setCapacityPercent: (capacityPercent) =>
    set((state) => ({ stats: { ...state.stats, capacityPercent } })),
  markFetched: () =>
    set((state) => ({
      stats: { ...state.stats, lastFetchedAt: Date.now() },
    })),
  clearStats: () => set({ stats: initialStats }),
}));
