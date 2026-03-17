import { create } from "zustand";
import axios from "axios";
import { fetchApi } from "../api";
import { useAuthStore } from "./auth-store";

export type UserType = "customer" | "salon_owner" | "exploring" | null;
export type Gender = "female" | "male" | "other" | null;

export interface OnboardingAnswers {
  user_type: UserType;
  gender: Gender;
  age_group: string | null;

  // customer
  customer_services: string[];
  customer_loyalty: string | null;
  customer_frequency: string | null;
  customer_priority: string[];
  customer_pain_point: string | null;

  // salon owner
  professional_role: string | null;
  salon_type: string[];
  salon_team_size: string | null;
  salon_client_volume: string | null;
  salon_booking_method: string[];
  salon_biggest_problem: string[];
}

interface OnboardingStore {
  currentStep: number;
  showWelcome: boolean;
  isSubmitting: boolean;

  answers: OnboardingAnswers;

  setShowWelcome: (val: boolean) => void;
  setStep: (step: number) => void;

  nextStep: () => void;
  prevStep: () => void;

  setAnswer: <K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K]
  ) => void;

  saveStep: (stepId: string, token: string | null) => Promise<void>;

  reset: () => void;
}

const initialAnswers: OnboardingAnswers = {
  user_type: null,
  gender: null,
  age_group: null,

  customer_services: [],
  customer_loyalty: null,
  customer_frequency: null,
  customer_priority: [],
  customer_pain_point: null,

  professional_role: null,
  salon_type: [],
  salon_team_size: null,
  salon_client_volume: null,
  salon_booking_method: [],
  salon_biggest_problem: [],
};

export const useOnboardingStore = create<OnboardingStore>((set, get) => ({
  currentStep: 0,
  showWelcome: true,
  isSubmitting: false,

  answers: initialAnswers,

  setShowWelcome: (val) => set({ showWelcome: val }),

  setStep: (step) => set({ currentStep: step }),

  nextStep: () =>
    set((state) => ({
      currentStep: state.currentStep + 1,
    })),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(0, state.currentStep - 1),
    })),

  setAnswer: (key, value) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [key]: value,
      },
    })),

  saveStep: async (stepId: string,token) => {
    const { answers } = get();
    const value = answers[stepId as keyof OnboardingAnswers];

    set({ isSubmitting: true });
    try {
      await fetchApi("/api/v1/onboarding/responses", {
        method: "POST",
        token,
        body: JSON.stringify({
            stepId,
            answers: {[stepId] :value},
          }),
      });
    } catch (error) {
      console.error("Onboarding save failed", error);
      throw error;
    } finally {
      set({ isSubmitting: false });
    }
  },

  reset: () =>
    set({
      currentStep: 0,
      showWelcome: true,
      answers: initialAnswers,
    }),
}));
