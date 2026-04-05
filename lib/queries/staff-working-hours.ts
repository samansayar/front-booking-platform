import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";
import type { WorkingDayDto } from "@/lib/queries/working-hours";

export type StaffWorkingHourDto = {
  startTime: string;
  endTime: string;
};

export type StaffBreakTimeDto = {
  id: string;
  /** Set for one-off breaks */
  date?: string | null;
  /** 0..6 recurring weekly */
  weekday?: number | null;
  startTime: string;
  endTime: string;
};

export type CreateStaffBreakPayload = {
  date?: string;
  weekday?: number;
  startTime: string;
  endTime: string;
};

export const staffWorkingHoursKeys = {
  days: (salonId: string, salonStaffId: string) =>
    ["staff-working-days", salonId, salonStaffId] as const,
  breaks: (salonId: string, salonStaffId: string) =>
    ["staff-break-times", salonId, salonStaffId] as const,
};

type StaffWorkingHourRaw = {
  id: string;
  staffWorkingDayId: string;
  startTime: string;
  endTime: string;
};

type StaffWorkingDayRaw = {
  id?: string;
  salonStaffId?: string;
  weekday: number;
  isClosed: boolean;
  workingHours?: StaffWorkingHourRaw[];
};

type StaffBreakTimeRaw = {
  id: string;
  salonStaffId: string;
  date: string | null;
  weekday: number | null;
  startTime: string;
  endTime: string;
};

function mapStaffWorkingDays(raw: StaffWorkingDayRaw[]): WorkingDayDto[] {
  return raw.map((d) => ({
    id: d.id,
    weekday: d.weekday,
    isClosed: d.isClosed,
    hours: (d.workingHours ?? []).map((h) => ({
      startTime: h.startTime,
      endTime: h.endTime,
    })),
  }));
}

function mapStaffBreakTimes(raw: StaffBreakTimeRaw[]): StaffBreakTimeDto[] {
  return raw.map((b) => ({
    id: b.id,
    date: b.date ?? undefined,
    weekday: b.weekday ?? undefined,
    startTime: b.startTime,
    endTime: b.endTime,
  }));
}

function staffScheduleBase(salonId: string, salonStaffId: string) {
  return `/api/v1/staff-working-hours/salons/${salonId}/staff/${salonStaffId}`;
}

async function fetchStaffWorkingDays(
  token: string,
  salonId: string,
  salonStaffId: string
): Promise<WorkingDayDto[]> {
  const res = await fetchApi(`${staffScheduleBase(salonId, salonStaffId)}`, {
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "FETCH_STAFF_WORKING_DAYS_FAILED"
    );
  }

  const raw: StaffWorkingDayRaw[] = await res.json();
  return mapStaffWorkingDays(raw);
}

export function useStaffWorkingDaysQuery(
  salonId: string | undefined,
  salonStaffId: string | undefined
) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: [
      ...staffWorkingHoursKeys.days(salonId ?? "", salonStaffId ?? ""),
      token ?? "",
    ],
    queryFn: () =>
      fetchStaffWorkingDays(token!, salonId!, salonStaffId!),
    enabled: !!token && !!salonId && !!salonStaffId,
    staleTime: 60_000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

async function updateStaffWorkingDays(
  token: string,
  salonId: string,
  salonStaffId: string,
  days: WorkingDayDto[]
): Promise<WorkingDayDto[]> {
  const body = {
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

  const res = await fetchApi(`${staffScheduleBase(salonId, salonStaffId)}`, {
    method: "PUT",
    body: JSON.stringify(body),
    token,
  });

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(
      (errBody as { message?: string }).message ??
        "UPDATE_STAFF_WORKING_DAYS_FAILED"
    );
  }

  const raw: StaffWorkingDayRaw[] = await res.json();
  return mapStaffWorkingDays(raw);
}

export function useUpdateStaffWorkingDaysMutation(
  salonId: string | undefined,
  salonStaffId: string | undefined
) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (days: WorkingDayDto[]) =>
      updateStaffWorkingDays(token!, salonId!, salonStaffId!, days),
    onSuccess: () => {
      if (salonId && salonStaffId) {
        queryClient.invalidateQueries({
          queryKey: staffWorkingHoursKeys.days(salonId, salonStaffId),
        });
      }
    },
  });
}

async function fetchStaffBreakTimes(
  token: string,
  salonId: string,
  salonStaffId: string
): Promise<StaffBreakTimeDto[]> {
  const res = await fetchApi(
    `${staffScheduleBase(salonId, salonStaffId)}/break-times`,
    { token }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "FETCH_STAFF_BREAK_TIMES_FAILED"
    );
  }

  const raw: StaffBreakTimeRaw[] = await res.json();
  return mapStaffBreakTimes(raw);
}

export function useStaffBreakTimesQuery(
  salonId: string | undefined,
  salonStaffId: string | undefined
) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: [
      ...staffWorkingHoursKeys.breaks(salonId ?? "", salonStaffId ?? ""),
      token ?? "",
    ],
    queryFn: () =>
      fetchStaffBreakTimes(token!, salonId!, salonStaffId!),
    enabled: !!token && !!salonId && !!salonStaffId,
    staleTime: 60_000,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
  });
}

async function createStaffBreakTime(
  token: string,
  salonId: string,
  salonStaffId: string,
  payload: CreateStaffBreakPayload
): Promise<void> {
  const res = await fetchApi(
    `${staffScheduleBase(salonId, salonStaffId)}/break-times`,
    {
      method: "POST",
      body: JSON.stringify(payload),
      token,
    }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "CREATE_STAFF_BREAK_FAILED"
    );
  }
}

async function deleteStaffBreakTime(
  token: string,
  salonId: string,
  salonStaffId: string,
  breakTimeId: string
): Promise<void> {
  const res = await fetchApi(
    `${staffScheduleBase(salonId, salonStaffId)}/break-times/${breakTimeId}`,
    {
      method: "DELETE",
      token,
    }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { message?: string }).message ?? "DELETE_STAFF_BREAK_FAILED"
    );
  }
}

export function useCreateStaffBreakMutation(
  salonId: string | undefined,
  salonStaffId: string | undefined
) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStaffBreakPayload) =>
      createStaffBreakTime(token!, salonId!, salonStaffId!, payload),
    onSuccess: () => {
      if (salonId && salonStaffId) {
        queryClient.invalidateQueries({
          queryKey: staffWorkingHoursKeys.breaks(salonId, salonStaffId),
        });
      }
    },
  });
}

export function useDeleteStaffBreakMutation(
  salonId: string | undefined,
  salonStaffId: string | undefined
) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (breakTimeId: string) =>
      deleteStaffBreakTime(token!, salonId!, salonStaffId!, breakTimeId),
    onSuccess: () => {
      if (salonId && salonStaffId) {
        queryClient.invalidateQueries({
          queryKey: staffWorkingHoursKeys.breaks(salonId, salonStaffId),
        });
      }
    },
  });
}
