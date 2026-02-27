import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

export type CreateServicePayload = {
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  isActive?: boolean;
};

async function createServiceRequest(
  token: string,
  salonId: string,
  payload: CreateServicePayload
): Promise<{ id: string }> {
  const res = await fetchApi(`/api/v1/salons/${salonId}/services`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("CREATE_SERVICE_FAILED");
  return (await res.json()) as { id: string };
}

export function useCreateServiceMutation(salonId: string | null) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateServicePayload) =>
      createServiceRequest(token!, salonId!, payload),
    onSuccess: (_, __, context) => {
      if (salonId) {
        queryClient.invalidateQueries({ queryKey: ["salon-services", salonId] });
        queryClient.invalidateQueries({ queryKey: ["my-salons", token ?? ""] });
      }
    },
  });
}
