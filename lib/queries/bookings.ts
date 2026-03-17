import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store/auth-store'
import { CancelBookingDto } from '../../../subscription-barber/src/bookings/dto/cancel-booking.dto';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELED'
  | 'CANCELED_BY_USER'
  | 'CANCELED_BY_SALON'
  | 'RESCHEDULED'
  | 'NO_SHOW'

export type Booking = {
  id: string
  salonId: string
  serviceId: string
  customerName: string
  customerMobile: string
  date: string
  startTime: string
  endTime: string
  status: BookingStatus
  parentBookingId?: string | null
  createdAt: string
  salon?: { id: string; name: string }
  service?: { id: string; name: string; durationMinutes: number }
}

export type AvailabilityResponse = {
  date: string
  slots: string[]
}

export type CreateBookingPayload = {
  salonId: string
  serviceId: string
  date: string
  startTime: string
  customerName: string
  customerMobile: string
}
// ساختار بدنه درخواست بر اساس استانداردهای معمول سیستم‌های نوبت‌دهی
export interface RescheduleBookingDto {
    customerMobile: string; // با توجه به API لغو، احتمالا اینجا هم نیاز است
    date: string; // فرمت مثلا: 'YYYY-MM-DD'
    startTime: string; // فرمت مثلا: 'HH:mm'
}

interface RescheduleParams {
    bookingId: string;
    data: RescheduleBookingDto;
}
// --- Fetch My Bookings (Customer) ---
async function fetchMyBookings(token: string): Promise<Booking[]> {
  const res = await fetchApi('/api/v1/bookings/my', { token })
  if (res.status === 401) throw new Error('UNAUTHORIZED')
  if (!res.ok) throw new Error('FETCH_MY_BOOKINGS_FAILED')
  return (await res.json()) as Booking[]
}

export function useMyBookingsQuery() {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ['my-bookings', token ?? ''],
    queryFn: () => fetchMyBookings(token!),
    enabled: !!token,
    staleTime: 30 * 1000,
    retry: (_, error) => (error as Error).message !== 'UNAUTHORIZED',
  })
}

// --- Reschedule Booking (Customer) ---

async function rescheduleBooking(token: string, params: RescheduleParams): Promise<void> {
    const res = await fetchApi(`/api/v1/bookings/${params.bookingId}/reschedule`, {
        method: "POST",
        token,
        headers: {
            "Content-Type": "application/json",
            "accept": "*/*",
        },
        body: JSON.stringify(params.data),
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message ?? "امکان تغییر زمان این نوبت وجود ندارد");
    }
}

export function useRescheduleBookingMutation() {
    const queryClient = useQueryClient();
    const token = useAuthStore((s) => s.token);

    return useMutation({
        mutationFn: (params: RescheduleParams) => rescheduleBooking(token!, params),
        onSuccess: () => {
            // رفرش کردن لیست نوبت‌ها پس از تغییر زمان موفق
            queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
            queryClient.invalidateQueries({ queryKey: ["salon-bookings"] });
        },
    });
}

async function fetchAvailableSlots(
  salonId: string,
  date: string,
  serviceId: string,
): Promise<AvailabilityResponse> {
  const res = await fetchApi(
    `/api/v1/salons/${salonId}/availability?date=${date}&serviceId=${serviceId}`,
  )
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? 'FETCH_AVAILABILITY_FAILED')
  }
  return (await res.json()) as AvailabilityResponse
}


// تابع اصلی برای ارسال درخواست به سرور
async function cancelMyBooking(
    token: string,
    bookingId: string,
    data: CancelBookingDto
  ): Promise<void> {
    const res = await fetchApi(`/api/v1/bookings/${bookingId}/cancel`, {
      method: "POST",
      token,
      // اضافه کردن هدرها و بادی طبق curl شما
      headers: {
        "Content-Type": "application/json",
        "accept": "*/*",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? "خطا در لغو نوبت");
    }
  }

  // هوک TanStack Query
  export function useCancelMyBookingMutation() {
    const queryClient = useQueryClient();
    const token = useAuthStore((s) => s.token);

    return useMutation({
      // حالا mutationFn یک آبجکت دریافت می‌کند که شامل آیدی و دیتای بدنه است
      mutationFn: ({ bookingId, data }: { bookingId: string; data: CancelBookingDto }) =>
        cancelMyBooking(token!, bookingId, data),
      onSuccess: () => {
        // رفرش کردن لیست نوبت‌ها بعد از لغو موفق
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      },
    });
  }


export function useAvailableSlotsQuery(
  salonId: string | undefined,
  date: string | undefined,
  serviceId: string | undefined,
) {
  return useQuery({
    queryKey: ['availability', salonId, date, serviceId],
    queryFn: () => fetchAvailableSlots(salonId!, date!, serviceId!),
    enabled: !!salonId && !!date && !!serviceId,
    staleTime: 30 * 1000,
  })
}

// --- Create Booking (public, no auth) ---

async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const res = await fetchApi('/api/v1/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body.message ?? 'CREATE_BOOKING_FAILED')
    ;((err as unknown) as Record<string, unknown>).status = res.status
    throw err
  }
  return (await res.json()) as Booking
}

export function useCreateBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createBooking,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ['availability', data.salonId],
      })
    },
  })
}

// --- List Bookings (auth required, for dashboard) ---

async function fetchBookings(
  token: string,
  params: { salonId?: string; status?: string },
): Promise<Booking[]> {
  const qs = new URLSearchParams()

  if (params.salonId) qs.set('salonId', params.salonId)
  if (params.status) qs.set('status', params.status)
  const res = await fetchApi(`/api/v1/bookings?${qs.toString()}`, { token })
  if (res.status === 401) throw new Error('UNAUTHORIZED')
  if (!res.ok) throw new Error('FETCH_BOOKINGS_FAILED')
  return (await res.json()) as Booking[]
}

export function useSalonBookingsQuery(
  salonId: string | undefined,
  statusFilter?: string,
) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ['salon-bookings', salonId, statusFilter, token ?? ''],
    queryFn: () =>
      fetchBookings(token!, {
        salonId,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
    enabled: !!token && !!salonId,
    staleTime: 30 * 1000,
    retry: (_, error) => (error as Error).message !== 'UNAUTHORIZED',
  })
}

// --- Cancel Booking by Salon (auth required) ---

async function cancelBookingBySalon(
  token: string,
  bookingId: string,
): Promise<Booking> {
  const res = await fetchApi(`/api/v1/bookings/${bookingId}/cancel-by-salon`, {
    method: 'POST',
    token,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? 'CANCEL_FAILED')
  }
  return (await res.json()) as Booking
}

export function useCancelBookingBySalonMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookingId: string) => cancelBookingBySalon(token!, bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salon-bookings'] })
    },
  })
}

export function useCancelBackBookingBySalonMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookingId: string) => cancelBookingBySalon(token!, bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salon-bookings'] })
    },
  })
}

// --- Update Booking Status (auth required) ---

async function updateBookingStatus(
  token: string,
  bookingId: string,
  status: BookingStatus,
): Promise<Booking> {
  const res = await fetchApi(`/api/v1/bookings/${bookingId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
    token,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? 'UPDATE_FAILED')
  }
  return (await res.json()) as Booking
}

export function useUpdateBookingMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: { bookingId: string; status: BookingStatus }) =>
      updateBookingStatus(token!, params.bookingId, params.status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salon-bookings'] })
    },
  })
}
