// store/staff-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface StaffState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  bookingFilter: string;
  setBookingFilter: (filter: string) => void;
}

export const useStaffStore = create<StaffState>()(
  persist(
    (set) => ({
      activeTab: 'bookings',
      setActiveTab: (tab) => set({ activeTab: tab }),
      bookingFilter: 'today',
      setBookingFilter: (filter) => set({ bookingFilter: filter }),
    }),
    {
      name: 'staff-storage',
    }
  )
);
