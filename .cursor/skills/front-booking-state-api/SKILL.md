---
name: front-booking-state-api
description: Use Zustand for all component state and TanStack Query (useQuery, useMutation) for API calls in the front-booking-platform. Use when adding or refactoring state or API logic in the booking front-end.
---

# Front Booking Platform: State & API

Use **Zustand** for component/UI state and **TanStack Query** for server state (API) in `front-booking-platform`.

## State: Zustand

- **Component/UI state**: Use Zustand stores instead of scattered `useState` for step, loading, error, form values, modals, and any state shared or used in multiple places.
- **Auth token**: Prefer a small auth store (e.g. `useAuthStore`) for token and user identity so dashboard and auth pages read/write the same source.
- **Store location**: `front-booking-platform/store/` (e.g. `auth.ts`, `ui.ts`, feature-specific slices).

**Minimal store example:**

```typescript
// store/auth.ts
import { create } from "zustand";

type AuthState = {
  token: string | null;
  setToken: (token: string | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  setToken: (token) => set({ token }),
}));
```

**Hydrate token from storage in a layout or provider:**

```typescript
useEffect(() => {
  const t = typeof window !== "undefined" ? localStorage.getItem("booking_token") : null;
  useAuthStore.getState().setToken(t);
}, []);
```

**In components:** Use selectors to avoid unnecessary re-renders.

```typescript
const token = useAuthStore((s) => s.token);
const setToken = useAuthStore((s) => s.setToken);
```

## API: TanStack Query

- **All server data**: Use `useQuery` for GET (e.g. `/api/v1/users/me`, `/api/v1/salons/my`, `/api/v1/bookings`). No raw `fetch` + `useState` for loading/error/data.
- **Mutations**: Use `useMutation` for POST/PATCH/DELETE (e.g. request-otp, verify-otp, create booking). Invalidate or update queries in `onSuccess`.
- **Base URL**: Keep `NEXT_PUBLIC_API_BASE_URL` (or env) in a single place (e.g. `lib/api.ts` or query client base URL) and use it in query keys and fetchers.

**Provider:** Wrap the app with `QueryClientProvider` (e.g. in `app/layout.tsx` or a root layout).

```typescript
// app/providers.tsx
"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
```

**Query example (current user):**

```typescript
// hooks/useMe.ts or similar
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

export function useMe() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["users", "me", token ?? ""],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    enabled: !!token,
  });
}
```

**Mutation example (request OTP):**

```typescript
export function useRequestOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mobile: string) => {
      const res = await fetch(`${API_BASE}/api/v1/auth/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      if (!res.ok) throw new Error("Request OTP failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });
}
```

## Conventions

| Concern            | Use              | Avoid                    |
|--------------------|------------------|--------------------------|
| UI/step/loading    | Zustand store    | Many local `useState`    |
| Auth token / user  | Zustand + Query  | Only localStorage + fetch |
| GET / server data  | `useQuery`       | `fetch` + `useEffect`    |
| POST/PATCH/DELETE  | `useMutation`    | Raw `fetch` in handlers  |
| Base URL / client  | One `lib/api` or config | Repeating env in every file |

## Checklist

- [ ] New UI/flow state lives in a Zustand store (or existing store slice).
- [ ] New API reads use `useQuery` with a clear `queryKey` and `queryFn`.
- [ ] New API writes use `useMutation`; invalidate or update related queries in `onSuccess`.
- [ ] Auth token is read from Zustand (optionally synced from localStorage once on load).
