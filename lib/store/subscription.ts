// lib/store/subscription.ts

import { create } from "zustand";
import { Subscription } from "../types";

interface SubscriptionFilters {
  search: string;
  status: "all" | "ACCEPTED" | "REJECTED" | "expired" | "pending";
  plan: "all" | "basic" | "standard" | "premium";
}

interface SubscriptionsState {
  subscriptions: Subscription[];
  activeSubscription: Subscription | null;
  filters: SubscriptionFilters;

  // modal states
  editingSubscription: Subscription | null;
  deletingSubscription: Subscription | null;

  setSubscriptions: (subscriptions: Subscription[]) => void;
  setActiveSubscription: (subscription: Subscription | null) => void;
  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (id: number, patch: Partial<Subscription>) => void;
  removeSubscription: (id: number) => void;

  setFilter: <K extends keyof SubscriptionFilters>(
    key: K,
    value: SubscriptionFilters[K]
  ) => void;
  resetFilters: () => void;

  openEditModal: (subscription: Subscription) => void;
  closeEditModal: () => void;
  openDeleteDialog: (subscription: Subscription) => void;
  closeDeleteDialog: () => void;

  creatingSubscription: boolean;
openCreateModal: () => void;
closeCreateModal: () => void;
}

const defaultFilters: SubscriptionFilters = {
  search: "",
  status: "all",
  plan: "all",
};

export const useSubscriptionsStore = create<SubscriptionsState>((set) => ({
  subscriptions: [],
  activeSubscription: null,
  filters: defaultFilters,
  editingSubscription: null,
  deletingSubscription: null,

  setSubscriptions: (subscriptions) => set({ subscriptions }),

  setActiveSubscription: (activeSubscription) => set({ activeSubscription }),

  addSubscription: (subscription) =>
    set((state) => ({
      subscriptions: [subscription, ...state.subscriptions],
      activeSubscription:
        subscription.status === "active"
          ? subscription
          : state.activeSubscription,
    })),

  updateSubscription: (id, patch) =>
    set((state) => ({
      subscriptions: state.subscriptions.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
      activeSubscription:
        state.activeSubscription?.id === id
          ? { ...state.activeSubscription, ...patch }
          : state.activeSubscription,
    })),

  removeSubscription: (id) =>
    set((state) => ({
      subscriptions: state.subscriptions.filter((s) => s.id !== id),
      activeSubscription:
        state.activeSubscription?.id === id
          ? null
          : state.activeSubscription,
    })),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  openEditModal: (subscription) => set({ editingSubscription: subscription }),
  closeEditModal: () => set({ editingSubscription: null }),
  openDeleteDialog: (subscription) => set({ deletingSubscription: subscription }),
  closeDeleteDialog: () => set({ deletingSubscription: null }),

  creatingSubscription: false,
openCreateModal: () => set({ creatingSubscription: true }),
closeCreateModal: () => set({ creatingSubscription: false }),
}));
