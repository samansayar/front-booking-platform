import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

export type BreakTimeDto = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
};

async function fetchBreakTimes(
  token: string,
  salonId: string
): Promise<BreakTimeDto[]> {

  const res = await fetchApi(
    `/api/v1/working-hours/salons/${salonId}/break-times`,
    { token }
  );

  if (res.status === 401) throw new Error("UNAUTHORIZED");

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "FETCH_BREAK_TIMES_FAILED");
  }

  return res.json();
}

export function useBreakTimesQuery(salonId: string | undefined) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["break-times", salonId, token ?? ""],
    queryFn: () => fetchBreakTimes(token!, salonId!),
    enabled: !!token && !!salonId,
  });
}

/* ---------------- create ---------------- */

async function createBreakTime(
  token: string,
  salonId: string,
  data: Omit<BreakTimeDto, "id">
) {

  const res = await fetchApi(
    `/api/v1/working-hours/salons/${salonId}/break-times`,
    {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? "CREATE_BREAK_FAILED");
  }

  return res.json();
}

export function useCreateBreakMutation(salonId: string | undefined) {

  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<BreakTimeDto, "id">) =>
      createBreakTime(token!, salonId!, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["break-times", salonId],
      });
    },
  });
}

/* ---------------- delete ---------------- */

async function deleteBreakTime(
  token: string,
  salonId: string,
  id: string
) {

  const res = await fetchApi(
    `/api/v1/working-hours/salons/${salonId}/break-times/${id}`,
    {
      method: "DELETE",
      token,
    }
  );

  if (!res.ok) {
    throw new Error("DELETE_BREAK_FAILED");
  }
}

export function useDeleteBreakMutation(salonId: string | undefined) {

  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteBreakTime(token!, salonId!, id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["break-times", salonId],
      });
    },
  });
}
