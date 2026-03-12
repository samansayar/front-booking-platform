import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELED"
  | "CANCELED_BY_USER"
  | "CANCELED_BY_SALON"
  | "RESCHEDULED"
  | "NO_SHOW";

export type Booking = {
  id: string;
  salonId: string;
  serviceId: string;
  customerName: string;
  customerMobile: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  parentBookingId?: string | null;
  createdAt: string;
  salon?: { id: string; name: string };
  service?: { id: string; name: string; durationMinutes: number };
};

export type AvailabilityResponse = {
  date: string;
  slots: string[];
};

export type CreateBookingPayload = {
  salonId: string;
  serviceId: string;
  date: string;
  startTime: string;
  customerName: string;
  customerMobile: string;
};

// --- Availability (public) ---

async function fetchAvailableSlots(
  salonId: string,
  date: string,
  serviceId: string
): Promise<AvailabilityResponse> {
  const res = await fetchApi(
    `/api/v1/salons/${salonId}/availability?date=${date}&serviceId=${serviceId}`
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "FETCH_AVAILABILITY_FAILED");
  }
  return (await res.json()) as AvailabilityResponse;
}

export function useAvailableSlotsQuery(
  salonId: string | undefined,
  date: string | undefined,
  serviceId: string | undefined
) {
  return useQuery({
    queryKey: ["availability", salonId, date, serviceId],
    queryFn: () => fetchAvailableSlots(salonId!, date!, serviceId!),
    enabled: !!salonId && !!date && !!serviceId,
    staleTime: 30 * 1000,
  });
}

// --- Create Booking (public, no auth) ---

async function createBooking(
  payload: CreateBookingPayload
): Promise<Booking> {
  const res = await fetchApi("/api/v1/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message ?? "CREATE_BOOKING_FAILED");
    (err as unknown as Record<string, unknown>).status = res.status;
    throw err;
  }
  return (await res.json()) as Booking;
}

export function useCreateBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["availability", data.salonId],
      });
    },
  });
}

// --- List Bookings (auth required, for dashboard) ---

async function fetchBookings(
  token: string,
  params: { salonId?: string; status?: string }
): Promise<Booking[]> {
  const qs = new URLSearchParams();
  console.log(params);
  if (params.salonId) qs.set("salonId", params.salonId);
  if (params.status) qs.set("status", params.status);
  const res = await fetchApi(`/api/v1/bookings?${qs.toString()}`, { token });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("FETCH_BOOKINGS_FAILED");
  return (await res.json()) as Booking[];
}

export function useSalonBookingsQuery(
  salonId: string | undefined,
  statusFilter?: string
) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["salon-bookings", salonId, statusFilter, token ?? ""],
    queryFn: () =>
      fetchBookings(token!, {
        salonId,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
    enabled: !!token && !!salonId,
    staleTime: 30 * 1000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

// --- Cancel Booking by Salon (auth required) ---

async function cancelBookingBySalon(
  token: string,
  bookingId: string
): Promise<Booking> {
  const res = await fetchApi(`/api/v1/bookings/${bookingId}/cancel-by-salon`, {
    method: "POST",
    token,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "CANCEL_FAILED");
  }
  return (await res.json()) as Booking;
}

export function useCancelBookingBySalonMutation() {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => cancelBookingBySalon(token!, bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salon-bookings"] });
    },
  });
}

export function useCancelBackBookingBySalonMutation() {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => cancelBookingBySalon(token!, bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salon-bookings"] });
    },
  });
}

// --- Update Booking Status (auth required) ---

async function updateBookingStatus(
  token: string,
  bookingId: string,
  status: BookingStatus
): Promise<Booking> {
  const res = await fetchApi(`/api/v1/bookings/${bookingId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
    token,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "UPDATE_FAILED");
  }
  return (await res.json()) as Booking;
}

export function useUpdateBookingMutation() {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { bookingId: string; status: BookingStatus }) =>
      updateBookingStatus(token!, params.bookingId, params.status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["salon-bookings"] });
    },
  });
}
