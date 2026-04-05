import { create } from "zustand";

interface ProfileState {
  isEditing: boolean;
  setEditing: (v: boolean) => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  isEditing: false,
  setEditing: (v) => set({ isEditing: v }),
}));
