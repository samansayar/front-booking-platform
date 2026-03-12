import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

/* ------------------------------------------------------------------ */
/* Types (DTO aligned with backend)                                    */
/* ------------------------------------------------------------------ */

export type WorkingHourDto = {
  startTime: string; // "HH:mm"
  endTime: string;
};

export type WorkingDayDto = {
  id?: string;
  weekday: number; // 0..6
  isClosed: boolean;
  hours?: WorkingHourDto[];
};

export type SetWorkingDaysPayload = {
  days: WorkingDayDto[];
};

/* ------------------------------------------------------------------ */
/* Raw API response type                                               */
/* ------------------------------------------------------------------ */

type WorkingHourRaw = {
  id: string;
  workingDayId: string;
  startTime: string;
  endTime: string;
};

type WorkingDayRaw = {
  id: string;
  salonId: string;
  weekday: number;
  isClosed: boolean;
  workingHours: WorkingHourRaw[];
};

/* ------------------------------------------------------------------ */
/* Mapper: raw → DTO                                                   */
/* ------------------------------------------------------------------ */

function mapRawToDto(raw: WorkingDayRaw[]): WorkingDayDto[] {
  return raw.map((item) => ({
    id: item.id,
    weekday: item.weekday,
    isClosed: item.isClosed,
    hours: item.workingHours.map((h) => ({
      startTime: h.startTime,
      endTime: h.endTime,
    })),
  }));
}

/* ------------------------------------------------------------------ */
/* Fetch Working Days (auth required - admin panel)                    */
/* ------------------------------------------------------------------ */

async function fetchWorkingDays(
  token: string,
  salonId: string
): Promise<WorkingDayDto[]> {
  const res = await fetchApi(
    `/api/v1/working-hours/salons/${salonId}`,
    { token }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "FETCH_WORKING_DAYS_FAILED");
  }

  const raw: WorkingDayRaw[] = await res.json();

  // ✅ تبدیل workingHours → hours
  return mapRawToDto(raw);
}

export function useWorkingDaysQuery(salonId: string | undefined) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["working-days", salonId, token ?? ""],
    queryFn: () => fetchWorkingDays(token!, salonId!),
    enabled: !!token && !!salonId,
    staleTime: 60 * 1000,
    retry: (_, error) =>
      (error as Error).message !== "UNAUTHORIZED",
  });
}

/* ------------------------------------------------------------------ */
/* Update Working Days (PUT)                                           */
/* ------------------------------------------------------------------ */

async function updateWorkingDays(
  token: string,
  salonId: string,
  payload: SetWorkingDaysPayload
): Promise<void> {
  const res = await fetchApi(
    `/api/v1/working-hours/salons/${salonId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
      token,
    }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "UPDATE_WORKING_DAYS_FAILED");
  }
}

export function useUpdateWorkingDaysMutation(salonId: string | undefined) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (days: WorkingDayDto[]) => {
      const payload: SetWorkingDaysPayload = {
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

      return updateWorkingDays(token!, salonId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["working-days", salonId],
      });
    },
  });
}
