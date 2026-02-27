import { fetchApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

type ProxyOptions = {
  withAuth?: boolean;
};

export async function apiProxy(
  path: string,
  init: RequestInit = {},
  options: ProxyOptions = {},
) {
  const token =
    options.withAuth === true ? useAuthStore.getState().token : null;
  return fetchApi(path, { ...init, token });
}

