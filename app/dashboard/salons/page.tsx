"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Toggle } from "@/components/ui/toggle";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { useAuthStore } from "@/lib/store/auth-store";
import { fetchApi } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

async function updateSalonActive(token: string, id: string, isActive: boolean) {
    const res = await fetchApi(`/api/v1/salons/${id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive }),
        token,
    });
    if (!res.ok) {
        if (res.status === 401) throw new Error("UNAUTHORIZED");
        if (res.status === 403) throw new Error("FORBIDDEN");
        throw new Error("UPDATE_SALON_ACTIVE_FAILED");
    }
}

export default function SalonsPage() {
    const token = useAuthStore((s) => s.token);
    const queryClient = useQueryClient();
    const { data: salons, isLoading, isError, error } = useMySalonsQuery();

    const toggleActiveMutation = useMutation({
        mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
            if (!token) throw new Error("UNAUTHORIZED");
            return updateSalonActive(token, id, isActive);
        },
        onSuccess: (_, variables) => {
            toast(variables.isActive ? "سالن فعال شد" : "سالن غیرفعال شد", {
                description: variables.isActive
                    ? "سالن برای نوبت‌گیری فعال شد."
                    : "سالن دیگر برای نوبت‌گیری فعال نخواهد بود.",
            });
            queryClient.invalidateQueries({ queryKey: ["my-salons"] });
        },
        onError: (err: Error) => {
            const msg =
                err.message === "UNAUTHORIZED"
                    ? "دسترسی شما منقضی شده، لطفاً دوباره وارد شوید."
                    : "در غیرفعال کردن سالن خطایی رخ داد.";
            toast.error("خطا", { description: msg });
        },
    });

    const handleToggleActive = (id: string, name: string, nextIsActive: boolean) => {
        // const message = nextIsActive
        //   ? `آیا از فعال کردن سالن «${name}» برای نوبت‌گیری مطمئن هستید؟`
        //   : `آیا از غیرفعال کردن سالن «${name}» مطمئن هستید؟ امکان نوبت‌گیری برای این سالن غیرفعال می‌شود.`;

        // if (!window.confirm(message)) {
        //   return;
        // }

        toggleActiveMutation.mutate({ id, isActive: nextIsActive });
    };

    return (
        <div className="p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>سالن‌های من</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            {isLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-24 rounded-xl" />
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-40 rounded-xl" />
                        ))}
                    </div>
                </div>
            ) : isError ? (
                <Alert variant="destructive">
                    <AlertTitle>خطا در دریافت سالن‌ها</AlertTitle>
                    <AlertDescription>
                        {(error as Error).message === "UNAUTHORIZED"
                            ? "لطفاً دوباره وارد شوید."
                            : "اتصال به سرور برقرار نشد یا خطا در دریافت لیست سالن‌ها."}
                    </AlertDescription>
                </Alert>
            ) : !salons || salons.length === 0 ? (
                <Card className="border-dashed bg-muted/40">
                    <CardHeader>
                        <CardTitle>هنوز سالنی ثبت نکرده‌اید</CardTitle>
                        <CardDescription>
                            برای شروع کار با سیستم نوبت‌دهی، ابتدا سالن خود را ثبت کنید.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-4" dir="rtl">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            بعد از ثبت سالن، لیست و مدیریت همه سالن‌ها در این صفحه نمایش داده می‌شود.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/salons/new">ایجاد سالن جدید</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1 text-right" dir="rtl">
                            <h1 className="text-lg font-semibold">سالن‌های من</h1>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                لیست سالن‌های شما
                            </p>
                        </div>
                        <Button asChild>
                            <Link href="/dashboard/salons/new">ایجاد سالن جدید</Link>
                        </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {salons.map((salon) => (
                            <Card
                                key={salon.id}
                                className="flex flex-col overflow-hidden border-zinc-200 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                            >
                                {salon.bannerImageUrl && (
                                    <div className="h-20 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                                        <img
                                            src={salon.bannerImageUrl}
                                            alt={salon.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                )}
                                <CardHeader className="flex flex-row items-start gap-3 pb-3">
                                    {salon.profileImageUrl && (
                                        <div className="mt-1 h-10 w-10 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                                            <img
                                                src={salon.profileImageUrl}
                                                alt={salon.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-1 text-right" dir="rtl">
                                        <CardTitle className="text-base">{salon.name}</CardTitle>
                                        <CardDescription>
                                            {salon.city ?? "شهر نامشخص"}
                                            {salon.address ? `، ${salon.address}` : ""}
                                        </CardDescription>
                                        {salon.username && (
                                            <a
                                                href={`/${salon.username}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-1 block text-xs text-primary underline-offset-4 hover:underline"
                                            >
                                                /{salon.username}
                                            </a>
                                        )}
                                        {typeof salon.isActive === "boolean" && (
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] ${salon.isActive
                                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                                                    }`}
                                            >
                                                {salon.isActive ? "فعال برای نوبت‌گیری" : "غیرفعال"}
                                            </span>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800">
                                    <div className="flex flex-wrap items-center gap-2" dir="rtl">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 px-2 text-[11px]"
                                            asChild
                                        >
                                            <Link href={`/dashboard/salons/${salon.id}`}>جزئیات سالن</Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 px-2 text-[11px]"
                                            asChild
                                        >
                                            <Link href={`/dashboard/salons/${salon.id}/edit`}>ویرایش مشخصات</Link>
                                        </Button>
                                    </div>
                                    {typeof salon.isActive === "boolean" && (
                                        <Toggle
                                            variant='outline'
                                            pressed={salon.isActive}
                                            disabled={toggleActiveMutation.isPending}
                                            onPressedChange={(next) =>
                                                handleToggleActive(salon.id, salon.name, next)
                                            }
                                            className="h-7 px-4 text-[11px]"
                                        >
                                            {salon.isActive ? "سالن فعال است" : "غیرفعال"}
                                        </Toggle>
                                    )}
                                </CardContent>
                                <CardFooter className="px-3"><Link className={cn(buttonVariants({ size: "sm", className: "w-full" }))} href={`/dashboard/salons/${salon.id}/staff`}>مدیریت نیرو ها</Link></CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
