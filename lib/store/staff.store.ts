// lib/store/staff-store.ts
import { create } from "zustand";

interface StaffStore {
  selectedSalonId: string | null;
  setSelectedSalonId: (id: string | null) => void;
}

export const useStaffStore = create<StaffStore>((set) => ({
  selectedSalonId: null,
  setSelectedSalonId: (id) => set({ selectedSalonId: id }),
}));
