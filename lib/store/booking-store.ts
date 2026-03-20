import { create } from "zustand";

export type BookingStep = "datetime" | "info" | "confirm" | "done";

type BookingState = {
  salonId: string;
  salonName: string;
  serviceId: string;
  serviceName: string;
  serviceDuration: number;
  servicePrice: number;
  date: string;
  startTime: string;
  customerName: string;
  customerMobile: string;
  step: BookingStep;
  open: boolean;
  bookingId: string | null;

  openSheet: (params: {
    salonId: string;
    salonName: string;
    serviceId: string;
    serviceName: string;
    serviceDuration: number;
    servicePrice: number;
  }) => void;
  closeSheet: () => void;
  setDate: (date: string) => void;
  setSlot: (time: string) => void;
  setCustomerInfo: (name: string, mobile: string) => void;
  setStep: (step: BookingStep) => void;
  setBookingId: (id: string) => void;
  reset: () => void;
};

const initialState = {
  salonId: "",
  salonName: "",
  serviceId: "",
  serviceName: "",
  serviceDuration: 0,
  servicePrice: 0,
  date: "",
  startTime: "",
  customerName: "",
  customerMobile: "",
  step: "datetime" as BookingStep,
  open: false,
  bookingId: null as string | null,
};

export const useBookingStore = create<BookingState>((set) => ({
  ...initialState,
  openSheet: (params) => {
      set({
        ...initialState,
        open: true,
        step: "datetime",
        ...params,
      })
  },
  closeSheet: () => set({ open: false }),
  setDate: (date) => set({ date }),
  setSlot: (time) => set({ startTime: time }),
  setCustomerInfo: (name, mobile) =>
    set({ customerName: name, customerMobile: mobile }),
  setStep: (step) => set({ step }),
  setBookingId: (id) => set({ bookingId: id }),
  reset: () => set(initialState),
}));
