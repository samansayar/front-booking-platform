export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export async function fetchApi(
  path: string,
  options: RequestInit & { token?: string | null; body?: any } = {}
): Promise<Response> {
  const { token, body, ...init } = options;
  const headers = new Headers(init.headers);

  // Check if the body is FormData; if so, remove the Content-Type header
  if (!(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${API_BASE_URL}${path}`, { ...init, headers, body });
}
