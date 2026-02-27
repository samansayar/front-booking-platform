import { create } from "zustand";

/** Minimal salon shape for hydrating the wizard in edit mode */
export type SalonForWizard = {
  username?: string | null;
  name: string;
  description?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  socialLinks?: { instagram?: string | null; telegram?: string | null } | null;
  lat?: number | null;
  lng?: number | null;
  isActive?: boolean;
  profileImageUrl?: string | null;
  bannerImageUrl?: string | null;
};

export type SalonWizardState = {
  username: string;
  name: string;
  description: string;
  phone: string;
  address: string;
  city: string;
  instagram: string;
  telegram: string;
  lat: string;
  lng: string;
  isActive: boolean;
  profileImage?: FileList;
  bannerImage?: FileList;
  profileImagePreviewUrl?: string | null;
  bannerImagePreviewUrl?: string | null;
  currentStep: number;
  setField: <K extends keyof Omit<SalonWizardState, "setField" | "setStep" | "reset" | "hydrate">>(
    key: K,
    value: SalonWizardState[K]
  ) => void;
  setStep: (step: number) => void;
  reset: () => void;
  /** Fill wizard from salon data (e.g. when opening edit page) */
  hydrate: (salon: SalonForWizard) => void;
};

const initialState: Omit<SalonWizardState, "setField" | "setStep" | "reset" | "hydrate"> = {
  username: "barbershop",
  name: "Barber Shop Tehran",
  description: "یک سالن نمونه برای تست سریع فرم ایجاد سالن.",
  phone: "+982112345678",
  address: "تهران، خیابان ولیعصر، کوچه نمونه ۱۲۳",
  city: "تهران",
  instagram: "barber.shop.tehran",
  telegram: "@barber_shop_tehran",
  lat: "35.6892",
  lng: "51.3890",
  isActive: true,
  profileImage: undefined,
  bannerImage: undefined,
  profileImagePreviewUrl: null,
  bannerImagePreviewUrl: null,
  currentStep: 0,
};

function parseHandleFromUrl(url: string | null | undefined): string {
  if (!url || typeof url !== "string") return "";
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    const handle = path.split("/").pop() ?? "";
    return handle.replace(/^@/, "");
  } catch {
    return url.replace(/^@/, "").trim();
  }
}

export const useSalonWizardStore = create<SalonWizardState>((set) => ({
  ...initialState,
  setField: (key, value) =>
    set((state) => ({
      ...state,
      [key]: value,
    })),
  setStep: (step) =>
    set((state) => ({
      ...state,
      currentStep: step < 0 ? 0 : step,
    })),
  reset: () => set(initialState),
  hydrate: (salon) =>
    set({
      username: salon.username ?? "",
      name: salon.name ?? "",
      description: salon.description ?? "",
      phone: salon.phone ?? "",
      address: salon.address ?? "",
      city: salon.city ?? "",
      instagram: parseHandleFromUrl(salon.socialLinks?.instagram) || "",
      telegram: parseHandleFromUrl(salon.socialLinks?.telegram) || "",
      lat: salon.lat != null ? String(salon.lat) : "",
      lng: salon.lng != null ? String(salon.lng) : "",
      isActive: salon.isActive ?? true,
      profileImage: undefined,
      bannerImage: undefined,
      profileImagePreviewUrl: salon.profileImageUrl ?? null,
      bannerImagePreviewUrl: salon.bannerImageUrl ?? null,
      currentStep: 0,
    }),
}));

