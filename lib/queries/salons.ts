import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

export type Salon = {
  id: string;
  username?: string | null;
  name: string;
  description?: string | null;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  isActive?: boolean;
  profileImageUrl?: string | null;
  bannerImageUrl?: string | null;
  lat?: number | null;
  lng?: number | null;
  socialLinks?: {
    instagram?: string | null;
    telegram?: string | null;
  } | null;
};

export type SalonService = {
  id: string;
  name: string;
  durationMinutes?: number;
  price?: number;
  isActive?: boolean;
};

export type SalonReviewReply = {
  id: string;
  comment?: string | null;
  createdAt?: string;
  user?: {
    id?: string;
    mobile?: string | null;
  } | null;
};

export type SalonReview = {
  id: string;
  rate?: number; // API returns rate (1-5)
  comment?: string | null;
  createdAt?: string;
  user?: {
    id?: string;
    mobile?: string | null;
  } | null;
  replies?: SalonReviewReply[] | null;
};

export type MyReview = {
    id: string;
    salonId: string;
    userId: string;
    rate: number;
    comment?: string | null;
    createdAt?: string;
    user?: {
      id?: string;
      mobile?: string | null;
    } | null;
  };

async function fetchMySalons(token: string): Promise<Salon[]> {
  const res = await fetchApi("/api/v1/salons/my", { token });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("FETCH_MY_SALONS_FAILED");
  return (await res.json()) as Salon[];
}

async function fetchAllSalons(): Promise<Salon[]> {
  const res = await fetchApi("/api/v1/salons");
  if (!res.ok) throw new Error("FETCH_MY_SALONS_FAILED");
  return (await res.json()) as Salon[];
}

async function fetchSalon(token: string, id: string): Promise<Salon> {
  const res = await fetchApi(`/api/v1/salons/${id}`, { token });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("FETCH_SALON_FAILED");
  return (await res.json()) as Salon;
}

/** Fetch salon by username (public profile, no auth required). */
async function fetchSalonByUsername(username: string): Promise<Salon> {
  const res = await fetchApi(`/api/v1/salons/by-username/${encodeURIComponent(username)}`);
  if (!res.ok) throw new Error("FETCH_SALON_FAILED");
  return (await res.json()) as Salon;
}

async function fetchSalonServices(salonId: string): Promise<SalonService[]> {
  const res = await fetchApi(`/api/v1/salons/${salonId}/services`);
  if (!res.ok) throw new Error("FETCH_SALON_SERVICES_FAILED");
  return (await res.json()) as SalonService[];
}

async function fetchSalonReviews(salonId: string): Promise<SalonReview[]> {
  const res = await fetchApi(`/api/v1/salons/${salonId}/reviews`);
  if (!res.ok) throw new Error("FETCH_SALON_REVIEWS_FAILED");
  return (await res.json()) as SalonReview[];
}

async function fetchMyReviews(token: string): Promise<MyReview[]> {
    const res = await fetchApi(`/api/v1/salons/{salonId}/reviews/my`, { token });
    if (res.status === 401) throw new Error("UNAUTHORIZED");
    if (!res.ok) throw new Error("FETCH_MY_REVIEWS_FAILED");
    return (await res.json()) as MyReview[];
  }

  export function useMyReviewsQuery() {
    const token = useAuthStore((s) => s.token);

    return useQuery({
      queryKey: ["my-reviews", token ?? ""],
      queryFn: () => fetchMyReviews(token!),
      enabled: !!token,
      staleTime: 60 * 1000,
      retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
    });
  }

export function useAllSalonsQuery() {
  return useQuery({
    queryKey: ["all-salons"],
    queryFn: () => fetchAllSalons(),
    staleTime: 60 * 1000,
    retry: (_, error) => (error as Error).message !== "Not found",
  });
}

export function useMySalonsQuery() {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["my-salons", token ?? ""],
    queryFn: () => fetchMySalons(token!),
    enabled: !!token,
    staleTime: 60 * 1000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

export function useSalonQuery(id: string | undefined) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["salon", id, token ?? ""],
    queryFn: () => fetchSalon(token!, id!),
    enabled: !!token && !!id,
    staleTime: 60 * 1000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

/** Fetch salon by username (public profile page). */
export function useSalonByUsernameQuery(username: string | undefined) {
  return useQuery({
    queryKey: ["salon-by-username", username],
    queryFn: () => fetchSalonByUsername(username!),
    enabled: !!username,
    staleTime: 60 * 1000,
  });
}

export function useSalonServicesQuery(id: string | undefined) {
  return useQuery({
    queryKey: ["salon-services", id],
    queryFn: () => fetchSalonServices(id!),
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

export function useSalonReviewsQuery(id: string | undefined) {
  return useQuery({
    queryKey: ["salon-reviews", id],
    queryFn: () => fetchSalonReviews(id!),
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

// --- Create Review (auth required) ---

export type CreateReviewPayload = {
  rate: number;
  comment?: string;
};

async function createReview(
  token: string,
  salonId: string,
  payload: CreateReviewPayload
): Promise<SalonReview> {
  const res = await fetchApi(`/api/v1/salons/${salonId}/reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message ?? "CREATE_REVIEW_FAILED");
    (err as unknown as Record<string, unknown>).status = res.status;
    throw err;
  }
  return (await res.json()) as SalonReview;
}

export function useCreateReviewMutation(salonId: string | undefined) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReviewPayload) =>
      createReview(token!, salonId!, payload),
    onSuccess: () => {
      if (salonId) {
        queryClient.invalidateQueries({ queryKey: ["salon-reviews", salonId] });
      }
    },
  });
}
