import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

/* ------------------------------------------------------------------ */
/* Types (DTO aligned with backend)                                    */
/* ------------------------------------------------------------------ */

export type StaffWorkingHourDto = {
  startTime: string; // "HH:mm"
  endTime: string;
};

export type StaffWorkingDayDto = {
  id?: string;
  weekday: number; // 0..6
  isClosed: boolean;
  hours?: StaffWorkingHourDto[];
};

export type SetStaffWorkingDaysPayload = {
  days: StaffWorkingDayDto[];
};

/* ------------------------------------------------------------------ */
/* Break time DTO                                                     */
/* ------------------------------------------------------------------ */

export type StaffBreakTimeDto = {
  id?: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
};

export type CreateStaffBreakPayload = {
  date: string;
  startTime: string;
  endTime: string;
};

/* ------------------------------------------------------------------ */
/* Raw API response mappings                                           */
/* ------------------------------------------------------------------ */

type StaffWorkingHourRaw = {
  id: string;
  workingDayId: string;
  startTime: string;
  endTime: string;
};

type StaffWorkingDayRaw = {
  id: string;
  staffId: string;
  weekday: number;
  isClosed: boolean;
  workingHours: StaffWorkingHourRaw[];
};

type StaffBreakTimeRaw = {
  id: string;
  staffId: string;
  date: string;
  startTime: string;
  endTime: string;
};

/* ------------------------------------------------------------------ */
/* Mapper functions                                                    */
/* ------------------------------------------------------------------ */

function mapStaffWorkingDays(raw: StaffWorkingDayRaw[]): StaffWorkingDayDto[] {
  return raw.map((d) => ({
    id: d.id,
    weekday: d.weekday,
    isClosed: d.isClosed,
    hours: d.workingHours.map((h) => ({
      startTime: h.startTime,
      endTime: h.endTime,
    })),
  }));
}

function mapStaffBreakTimes(raw: StaffBreakTimeRaw[]): StaffBreakTimeDto[] {
  return raw.map((b) => ({
    id: b.id,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
  }));
}

/* ------------------------------------------------------------------ */
/* FETCH working days                                                 */
/* ------------------------------------------------------------------ */

async function fetchStaffWorkingDays(
  token: string,
  staffId: string
): Promise<StaffWorkingDayDto[]> {
  const res = await fetchApi(`/api/v1/staff-working-hours/${staffId}/working-days`, {
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "FETCH_STAFF_WORKING_DAYS_FAILED");
  }

  const raw: StaffWorkingDayRaw[] = await res.json();
  return mapStaffWorkingDays(raw);
}

export function useStaffWorkingDaysQuery(staffId: string | undefined) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["staff-working-days", staffId, token ?? ""],
    queryFn: () => fetchStaffWorkingDays(token!, staffId!),
    enabled: !!token && !!staffId,
    staleTime: 60_000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

/* ------------------------------------------------------------------ */
/* UPDATE working days (PUT)                                           */
/* ------------------------------------------------------------------ */

async function updateStaffWorkingDays(
  token: string,
  staffId: string,
  payload: SetStaffWorkingDaysPayload
): Promise<void> {
  const res = await fetchApi(`/api/v1/staff-working-hours/${staffId}/working-days`, {
    method: "PUT",
    body: JSON.stringify(payload),
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "UPDATE_STAFF_WORKING_DAYS_FAILED");
  }
}

export function useUpdateStaffWorkingDaysMutation(staffId: string | undefined) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (days: StaffWorkingDayDto[]) => {
      const payload: SetStaffWorkingDaysPayload = {
        days: days.map((d) => ({
          weekday: d.weekday,
          isClosed: d.isClosed,
          hours: d.isClosed
            ? undefined
            : d.hours?.map((h) => ({
                startTime: h.startTime,
                endTime: h.endTime,
              })),
        })),
      };
      return updateStaffWorkingDays(token!, staffId!, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-working-days", staffId] });
    },
  });
}

/* ------------------------------------------------------------------ */
/* FETCH break times                                                  */
/* ------------------------------------------------------------------ */

async function fetchStaffBreakTimes(
  token: string,
  staffId: string
): Promise<StaffBreakTimeDto[]> {
  const res = await fetchApi(`/api/v1/staff-working-hours/${staffId}/break-times`, {
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "FETCH_STAFF_BREAK_TIMES_FAILED");
  }

  const raw: StaffBreakTimeRaw[] = await res.json();
  return mapStaffBreakTimes(raw);
}

export function useStaffBreakTimesQuery(staffId: string | undefined) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["staff-break-times", staffId, token ?? ""],
    queryFn: () => fetchStaffBreakTimes(token!, staffId!),
    enabled: !!token && !!staffId,
    staleTime: 60_000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

/* ------------------------------------------------------------------ */
/* CREATE and DELETE break times                                      */
/* ------------------------------------------------------------------ */

async function createStaffBreakTime(
  token: string,
  staffId: string,
  payload: CreateStaffBreakPayload
): Promise<void> {
  const res = await fetchApi(`/api/v1/staff-working-hours/${staffId}/break-times`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "CREATE_STAFF_BREAK_FAILED");
  }
}

async function deleteStaffBreakTime(
  token: string,
  staffId: string,
  breakId: string
): Promise<void> {
  const res = await fetchApi(`/api/v1/staff-working-hours/${staffId}/break-times/${breakId}`, {
    method: "DELETE",
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "DELETE_STAFF_BREAK_FAILED");
  }
}

/** Mutation for creating staff break time */
export function useCreateStaffBreakMutation(staffId: string | undefined) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStaffBreakPayload) =>
      createStaffBreakTime(token!, staffId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-break-times", staffId] });
    },
  });
}

/** Mutation for deleting staff break time */
export function useDeleteStaffBreakMutation(staffId: string | undefined) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (breakId: string) =>
      deleteStaffBreakTime(token!, staffId!, breakId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-break-times", staffId] });
    },
  });
}
export type CreateStaffBreakTimeDto = {
  date: string;       // YYYY-MM-DD
  startTime: string;  // HH:mm
  endTime: string;    // HH:mm
};
