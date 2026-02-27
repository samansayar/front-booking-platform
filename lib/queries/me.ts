import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/store/auth-store";
import { API_BASE_URL } from "@/lib/api";
import type { User } from "@/lib/store/auth-store";

async function fetchMe(token: string): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("FETCH_ME_FAILED");
  return res.json() as Promise<User>;
}

export function useMeQuery() {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ["me", token ?? ""],
    queryFn: async () => {
      const user = await fetchMe(token!);
      useAuthStore.getState().setUser(user);
      return user;
    },
    enabled: !!token,
    retry: (_, error) => (error as Error).message !== "UNAUTHORIZED",
    staleTime: 5 * 60 * 1000,
  });
}
