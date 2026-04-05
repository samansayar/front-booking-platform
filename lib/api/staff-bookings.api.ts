import { fetchApi } from "@/lib/api";

export type StaffBookingApi = {
  id: string;
  salonId: string;
  serviceId: string;
  staffId: string | null;
  customerName: string;
  customerId: string | null;
  customerMobile: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  service?: { id: string; name: string; durationMinutes: number };
  salon?: { id: string; name: string };
};

export async function fetchMyStaffBookings(
  token: string
): Promise<StaffBookingApi[]> {
  const res = await fetchApi("/api/v1/staff-bookings/list/my", { token });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "FETCH_STAFF_BOOKINGS_FAILED"
    );
  }
  return res.json();
}

export async function acceptStaffBooking(
  token: string,
  bookingId: string
): Promise<StaffBookingApi> {
  const res = await fetchApi(
    `/api/v1/staff-bookings/${bookingId}/accept`,
    { method: "PUT", token }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "ACCEPT_BOOKING_FAILED"
    );
  }
  return res.json();
}

export async function rejectStaffBooking(
  token: string,
  bookingId: string
): Promise<StaffBookingApi> {
  const res = await fetchApi(
    `/api/v1/staff-bookings/${bookingId}/reject`,
    { method: "PUT", token }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "REJECT_BOOKING_FAILED"
    );
  }
  return res.json();
}
