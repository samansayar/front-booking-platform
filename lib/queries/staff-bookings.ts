import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  acceptStaffBooking,
  fetchMyStaffBookings,
  rejectStaffBooking,
  type StaffBookingApi,
} from "@/lib/api/staff-bookings.api";
import { useAuthStore } from "@/lib/store/auth-store";

export const staffBookingsKeys = {
  my: (token: string | null) => ["staff-bookings", "my", token ?? ""] as const,
};

/** UI shape used by dashboard lists (nested customer/service). */
export type StaffBookingUi = {
  id: string;
  date: string;
  status: string;
  customer: { name: string; mobile: string; photo?: string | null };
  service: { name: string };
  salon?: { id: string; name: string };
  /** Parsed start instant for display */
  startAt: Date;
  endAt: Date;
};

function mapApiToUi(b: StaffBookingApi): StaffBookingUi {
  const startAt = new Date(b.startTime);
  const endAt = new Date(b.endTime);
  return {
    id: b.id,
    date: b.date,
    status: b.status,
    customer: {
      name: b.customerName,
      mobile: b.customerMobile,
      photo: null,
    },
    service: { name: b.service?.name ?? "خدمت" },
    salon: b.salon,
    startAt:
      Number.isNaN(startAt.getTime()) ? new Date(b.date) : startAt,
    endAt: Number.isNaN(endAt.getTime()) ? new Date(b.date) : endAt,
  };
}

async function loadBookings(token: string): Promise<StaffBookingUi[]> {
  const raw = await fetchMyStaffBookings(token);
  return raw.map(mapApiToUi);
}

export function useStaffBookingsQuery() {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: staffBookingsKeys.my(token),
    queryFn: () => loadBookings(token!),
    enabled: !!token,
    staleTime: 30_000,
    retry: (_, err) => (err as Error).message !== "UNAUTHORIZED",
  });
}

export function useUniqueStaffCustomers(bookings: StaffBookingUi[] | undefined) {
  return useMemo(() => {
    if (!bookings?.length) return [];
    const seen = new Map<
      string,
      { id: string; name: string; mobile: string; photo?: string | null }
    >();
    for (const b of bookings) {
      const k = b.customer.mobile;
      if (!seen.has(k)) {
        seen.set(k, {
          id: k,
          name: b.customer.name,
          mobile: b.customer.mobile,
          photo: b.customer.photo,
        });
      }
    }
    return [...seen.values()];
  }, [bookings]);
}

export function useAcceptStaffBookingMutation() {
  const token = useAuthStore((s) => s.token);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => acceptStaffBooking(token!, bookingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["staff-bookings"] });
    },
  });
}

export function useRejectStaffBookingMutation() {
  const token = useAuthStore((s) => s.token);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => rejectStaffBooking(token!, bookingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["staff-bookings"] });
    },
  });
}
