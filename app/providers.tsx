"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";

function AuthRehydrate() {
    const rehydrate = useAuthStore((s) => s.rehydrate);
    useEffect(() => {
        rehydrate();
    }, [rehydrate]);
    return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
    const [client] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000,
                    },
                },
            })
    );

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (!("serviceWorker" in navigator)) return;

        const register = async () => {
            try {
                await navigator.serviceWorker.register("/sw.js");
            } catch (error) {
                if (process.env.NODE_ENV === "development") {
                    console.error("Service worker registration failed:", error);
                }
            }
        };

        register();
    }, []);

    return (
        <QueryClientProvider client={client}>
            <RegisterSW/>
            <AuthRehydrate />
            {children}
        </QueryClientProvider>
    );
}

export default function RegisterSW() {
    useEffect(() => {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => console.log("SW registered", reg))
          .catch((err) => console.log("SW error", err))
      }
    }, [])

    return null
  }
