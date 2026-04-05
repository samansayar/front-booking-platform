import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getTokenFromCookie, setTokenCookie } from "@/lib/cookie";

export type User = {
  id?: string;
  name?: string;
  mobile?: string;
  role?: string;
  photo?: string | null;
};

type AuthState = {
  token: string | null;
  user: User | null;
  rehydrated: boolean;
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
  rehydrate: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      rehydrated: false,

      setToken: (token) => {
        setTokenCookie(token);
        set({ token });
      },

      setUser: (user) => set({ user }),

      logout: () => {
        setTokenCookie(null);
        set({ token: null, user: null });
      },

      rehydrate: () => {
        const token = getTokenFromCookie();
        set({ token: token ?? null, rehydrated: true });
      },
    }),
    {
      name: "auth-storage", // localStorage key
      partialize: (state) => ({
        user: state.user,   // only persist user (optional)
        token: state.token, // remove this if you only want cookie token
      }),
    }
  )
);
