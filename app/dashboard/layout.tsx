"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { useStatsStore } from "@/lib/store/stats-store";
import { useMeQuery } from "@/lib/queries/me";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { BottomNav } from "@/components/dashboard/bottom-nav";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const token = useAuthStore((s) => s.token);
    const rehydrated = useAuthStore((s) => s.rehydrated);
    const logout = useAuthStore((s) => s.logout);
    const clearStats = useStatsStore((s) => s.clearStats);
    const { data: user, error } = useMeQuery();
    const pathname = usePathname();

    const breadcrumbs: { href: string; label: string }[] = [
        { href: "/dashboard", label: "داشبورد" },
    ];
    if (pathname !== "/dashboard") {
        const segments = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
        const labels: Record<string, string> = {
            salons: "سالن‌های من",
            "salons/new": "ایجاد سالن",
            services: "خدمات من",
            "services/new": "ایجاد خدمات",
            bookings: "نوبت‌ها",
            "working-hours": "ساعات کاری",
            "break-times": "زمان استراحت",
            reviews: "نظرات",
            subscriptions: "اشتراک",
            profile: "پروفایل من",
        };
        let path = "";
        segments.forEach((seg, i) => {
            path += `/${seg}`;
            const key = segments.slice(0, i + 1).join("/");
            breadcrumbs.push({
                href: `/dashboard${path}`,
                label: labels[key] ?? seg,
            });
        });
    }

    useEffect(() => {
        if (typeof window === "undefined" || !rehydrated) return;
        if (!token) router.replace("/auth");
    }, [token, rehydrated, router]);

    useEffect(() => {
        if (error && (error as Error).message === "UNAUTHORIZED") {
            clearStats();
            useAuthStore.getState().logout();
            router.replace("/auth");
        }
    }, [error, router, clearStats]);

    const handleLogout = () => {
        clearStats();
        logout();
        router.replace("/auth");
    };

    if (!rehydrated || !token) return null;

    return (
        <SidebarProvider>
            <AppSidebar user={user ?? null} onLogout={handleLogout} />
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
                    <SidebarTrigger className="-me-1" />
                    <Separator
                        orientation="vertical"
                        className="me-2 h-4 data-[orientation=vertical]:h-4"
                    />
                    <Breadcrumb>
                        <BreadcrumbList>
                            {breadcrumbs.map((item, i) => (
                                <React.Fragment key={item.href}>
                                    {i > 0 && <BreadcrumbSeparator className="hidden md:block" />}
                                    <BreadcrumbItem className={i > 0 ? "hidden md:block" : undefined}>
                                        {i === breadcrumbs.length - 1 ? (
                                            <BreadcrumbPage>{item.label}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                </React.Fragment>
                            ))}
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 pb-16">
                    {children}
                </div>
                <BottomNav />
            </SidebarInset>
        </SidebarProvider>
    );
}
