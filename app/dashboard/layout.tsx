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
import { toast } from "sonner";
import { playNotificationSound } from "@/lib/notification-sound";
import { socket } from "@/lib/socket";
import { NotificationsDropdown } from "@/components/notifications/NotificationsDropdown";
import { useNotificationsStore } from "@/lib/store/notifications.store";


export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    // State ها
    const token = useAuthStore((s) => s.token);
    const rehydrated = useAuthStore((s) => s.rehydrated);
    const logout = useAuthStore((s) => s.logout);
    const clearStats = useStatsStore((s) => s.clearStats);
    const setUser = useAuthStore((s) => s.setUser);
    // const checkOnboarding = useOnboardingStore();

    // دریافت اطلاعات کاربر (شامل Role)
    const { data: user, error, isLoading } = useMeQuery();


    const { incrementUnread, addNotification} = useNotificationsStore()

    useEffect(() => {
        setUser(isLoading ? {} : user ?? {})
    }, [user, isLoading]);

    useEffect(() => {

        const sock = socket(token).connect()

        sock.on("connect", () => {
            console.log("connected WEBSOCKET")
        })

        sock.on("new_notification", (data) => {
            console.log("notification WEBSOCKET:", data)

            playNotificationSound()

            // اضافه کردن به لیست
            addNotification(data)

            // فقط badge آپدیت میشه
            incrementUnread()

            toast(data.title || "Notification", {
                description: data.message,
            })
        })

        return () => {
            sock.off("connect")
            sock.off("new_notification")
        }
    }, [token])


    // useEffect(() => {
    //     if (token !== "" && checkOnboarding.isFill === false) {
    //         checkOnboarding.checkOnboarding(token);
    //     }
    //     if (!checkOnboarding.isFill) return router.push('/onboarding');
    // }, [token, checkOnboarding.isFill]);



    // 1. تنظیمات مربوط به Breadcrumb برای تمام نقش‌ها
    const breadcrumbs: { href: string; label: string }[] = [
        { href: "/dashboard", label: "داشبورد" },
    ];

    if (pathname !== "/dashboard") {
        const segments = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);

        // دیکشنری عناوین شامل مسیرهای مشتری و صاحب سالن
        const labels: Record<string, string> = {
            // مسیرهای صاحب سالن
            salons: "سالن‌های من",
            "salons/new": "ایجاد سالن",
            services: "خدمات من",
            "services/new": "ایجاد خدمات",
            bookings: "مدیریت نوبت‌ها",
            "working-hours": "ساعات کاری",
            "break-times": "زمان استراحت",
            subscriptions: "اشتراک",

            // مسیرهای مشتری
            "my-booking": "نوبت‌های من",

            // مسیرهای مشترک
            reviews: "نظرات",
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

    // 2. مدیریت لاگین و توکن
    useEffect(() => {
        if (typeof window === "undefined" || !rehydrated) return;
        if (!token) router.replace("/auth");
    }, [token, rehydrated, router]);

    // 3. مدیریت ارورهای عدم دسترسی
    useEffect(() => {
        if (error && (error as Error).message === "UNAUTHORIZED") {
            clearStats();
            useAuthStore.getState().logout();
            router.replace("/auth");
        }
    }, [error, router, clearStats]);

    // 4. محافظت از مسیرها بر اساس نقش کاربر (Route Guarding)
    useEffect(() => {
        if (!user || !user.role) return;

        const role = user.role;
        const currentPath = pathname;

        // تعریف مسیرهای اختصاصی هر نقش برای جلوگیری از دسترسی غیرمجاز
        const ownerOnlyPaths = [
            "/dashboard/salons",
            "/dashboard/services",
            "/dashboard/bookings",
            "/dashboard/working-hours",
            "/dashboard/break-times"
        ];
        const customerOnlyPaths = [
            "/dashboard/my-booking"
        ];

        // اگر مشتری وارد مسیر آرایشگر شد
        if (role === "CUSTOMER" && ownerOnlyPaths.some(p => currentPath.startsWith(p))) {
            router.replace("/dashboard/my-booking");
        }

        // اگر آرایشگر وارد مسیر مشتری شد
        if (role === "SALON_OWNER" && customerOnlyPaths.some(p => currentPath.startsWith(p))) {
            router.replace("/dashboard/bookings");
        }
    }, [pathname, user, router]);

    const handleLogout = () => {
        clearStats();
        logout();
        router.replace("/auth");
    };

    // جلوگیری از رندر تا زمانی که توکن بررسی شده و دیتا در حال لود نیست
    if (!rehydrated || !token || isLoading) return null;

    return (
        <SidebarProvider>
            {/* پاس دادن نقش و اطلاعات کاربر به سایدبار */}
            <AppSidebar user={user ?? null} role={user?.role} onLogout={handleLogout} />

            <SidebarInset>
                <header className="flex w-full h-16 shrink-0 justify-between items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
                    <div className="flex items-center">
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
                    </div>
                    <NotificationsDropdown />
                </header>

                <div className="flex flex-1 flex-col gap-4 pb-16">
                    {children}
                </div>

                {/* پاس دادن نقش به منوی پایین */}
                <BottomNav role={user?.role} />
            </SidebarInset>
        </SidebarProvider>
    );
}
