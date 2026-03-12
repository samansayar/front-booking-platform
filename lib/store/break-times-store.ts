import { create } from "zustand";

export type BreakForm = {
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
};

interface BreakTimesStore {

  open: boolean;
  form: BreakForm;

  setOpen: (v: boolean) => void;

  setForm: (form: BreakForm) => void;

  resetForm: () => void;
}

export const useBreakTimesStore = create<BreakTimesStore>((set) => ({

  open: false,

  form: {
    date: "",
    startTime: "",
    endTime: "",
    reason: "",
  },

  setOpen: (v) => set({ open: v }),

  setForm: (form) => set({ form }),

  resetForm: () =>
    set({
      form: {
        date: "",
        startTime: "",
        endTime: "",
        reason: "",
      },
    }),
}));
