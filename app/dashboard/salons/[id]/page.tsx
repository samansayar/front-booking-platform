"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useSalonQuery,
    useSalonReviewsQuery,
    useSalonServicesQuery,
} from "@/lib/queries/salons";
import { Copy, ExternalLink, Check } from "lucide-react";
import { toast } from "sonner";

export default function SalonDetailsPage() {
    const params = useParams<{ id: string }>();
    const id = params?.id;
    const [copied, setCopied] = useState(false);

    const {
        data: salon,
        isLoading: salonLoading,
        isError: salonError,
    } = useSalonQuery(id);
    const {
        data: services,
        isLoading: servicesLoading,
        isError: servicesError,
    } = useSalonServicesQuery(id);
    const {
        data: reviews,
        isLoading: reviewsLoading,
        isError: reviewsError,
    } = useSalonReviewsQuery(id);

    const loading = salonLoading;

    return (
        <div className="p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard/salons">سالن‌های من</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>جزئیات سالن</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-32 rounded-xl" />
                    <div className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-40 rounded-xl" />
                        <Skeleton className="h-40 rounded-xl" />
                    </div>
                </div>
            ) : salonError || !salon ? (
                <Alert variant="destructive">
                    <AlertTitle>سالن پیدا نشد</AlertTitle>
                    <AlertDescription>
                        ممکن است سالن حذف شده باشد یا به آن دسترسی نداشته باشید.
                    </AlertDescription>
                </Alert>
            ) : (
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                            <div className="flex flex-1 flex-col gap-3 md:flex-row" dir="rtl">
                                {salon.profileImageUrl && (
                                    <div className="h-16 w-16 overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
                                        <img
                                            src={salon.profileImageUrl}
                                            alt={salon.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                )}
                                <div className="space-y-1 text-right">
                                    <CardTitle className="text-lg">{salon.name}</CardTitle>
                                    {salon.username ? (
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                dir="ltr"
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2 py-0.5 font-mono text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                                            >
                                                @{salon.username}
                                            </span>
                                            <a
                                                href={`/${salon.username}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" />
                                                مشاهده پروفایل عمومی
                                            </a>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 gap-1 text-xs"
                                                onClick={async () => {
                                                    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/${salon.username}`;
                                                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                                                        await navigator.clipboard.writeText(url);
                                                        setCopied(true);
                                                        toast.success("لینک کپی شد");
                                                        setTimeout(() => setCopied(false), 2000);
                                                    }
                                                }}
                                            >
                                                {copied ? (
                                                    <Check className="h-3.5 w-3.5" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5" />
                                                )}
                                                {copied ? "کپی شد" : "کپی لینک"}
                                            </Button>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-amber-600 dark:text-amber-400">
                                            آدرس پیج تنظیم نشده است.{" "}
                                            <Link
                                                href={`/dashboard/salons/${salon.id}/edit`}
                                                className="underline underline-offset-2"
                                            >
                                                از بخش ویرایش اضافه کنید
                                            </Link>
                                        </p>
                                    )}
                                    <CardDescription>
                                        {(salon.city ?? "شهر نامشخص") +
                                            (salon.address ? `، ${salon.address}` : "")}
                                    </CardDescription>
                                    {salon.phone && (
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                            تلفن: {salon.phone}
                                        </p>
                                    )}
                                    {salon.socialLinks && (salon.socialLinks.instagram || salon.socialLinks.telegram) && (
                                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                                            {salon.socialLinks.instagram && (
                                                <a
                                                    href={salon.socialLinks.instagram}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700 underline-offset-4 hover:underline dark:bg-zinc-800 dark:text-zinc-200"
                                                >
                                                    اینستاگرام
                                                </a>
                                            )}
                                            {salon.socialLinks.telegram && (
                                                <a
                                                    href={salon.socialLinks.telegram}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700 underline-offset-4 hover:underline dark:bg-zinc-800 dark:text-zinc-200"
                                                >
                                                    تلگرام
                                                </a>
                                            )}
                                        </div>
                                    )}
                                    {typeof salon.isActive === "boolean" && (
                                        <span
                                            className={`mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] ${salon.isActive
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                                                }`}
                                        >
                                            {salon.isActive ? "فعال برای نوبت‌گیری" : "غیرفعال"}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-2" dir="rtl">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                >
                                    <Link href={`/dashboard/salons/${salon.id}/edit`}>ویرایش مشخصات سالن</Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                >
                                    <Link href="/dashboard/services">مدیریت خدمات</Link>
                                </Button>
                            </div>
                        </CardHeader>
                        {salon.bannerImageUrl && (
                            <CardContent>
                                <div className="h-32 w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                                    <img
                                        src={salon.bannerImageUrl}
                                        alt={salon.name}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                            </CardContent>
                        )}
                    </Card>

                    <div className="grid gap-4 md:grid-cols-2" dir="rtl">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <CardTitle className="text-base">خدمات سالن</CardTitle>
                                        <CardDescription>
                                            لیست خدمات ثبت‌شده برای این سالن از
                                        </CardDescription>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <Link href={`/dashboard/services/new?s=${salon.id}`}>ایجاد سرویس +</Link>
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {servicesLoading ? (
                                    <div className="space-y-2">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <Skeleton key={i} className="h-10 rounded-lg" />
                                        ))}
                                    </div>
                                ) : servicesError ? (
                                    <Alert variant="destructive">
                                        <AlertTitle>خطا در دریافت خدمات</AlertTitle>
                                        <AlertDescription>امکان دریافت لیست خدمات وجود ندارد.</AlertDescription>
                                    </Alert>
                                ) : !services || services.length === 0 ? (
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                            هیچ سرویسی برای این سالن پیدا نشد.
                                        </p>
                                    </div>
                                ) : (
                                    <ul className="space-y-2 text-xs">
                                        {services.map((s) => (
                                            <li
                                                key={s.id}
                                                className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                                            >
                                                <div className="space-y-0.5">
                                                    <p className="font-medium text-zinc-900 dark:text-zinc-50">
                                                        {s.name}
                                                    </p>
                                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                                        {s.durationMinutes
                                                            ? `${s.durationMinutes} دقیقه`
                                                            : "مدت زمان نامشخص"}
                                                        {typeof s.price === "number" && ` · قیمت: ${s.price.toLocaleString()} تومان`}
                                                    </p>
                                                </div>
                                                {typeof s.isActive === "boolean" && (
                                                    <span className="text-[10px] text-zinc-500">
                                                        {s.isActive ? "فعال" : "غیرفعال"}
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">نظرات سالن</CardTitle>
                                <CardDescription>
                                    نظرات ثبت‌شده برای این سالن از
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {reviewsLoading ? (
                                    <div className="space-y-2">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <Skeleton key={i} className="h-10 rounded-lg" />
                                        ))}
                                    </div>
                                ) : reviewsError ? (
                                    <Alert variant="destructive">
                                        <AlertTitle>خطا در دریافت نظرات</AlertTitle>
                                        <AlertDescription>امکان دریافت نظرات این سالن وجود ندارد.</AlertDescription>
                                    </Alert>
                                ) : !reviews || reviews.length === 0 ? (
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        هنوز نظری برای این سالن ثبت نشده است.
                                    </p>
                                ) : (
                                    <ul className="space-y-3 text-xs">
                                        {reviews.map((r) => (
                                            <li
                                                key={r.id}
                                                className="rounded-lg border border-zinc-200 p-3 text-right dark:border-zinc-800"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-100">
                                                        امتیاز: {r.rate ?? "-"}
                                                    </span>
                                                    {r.user?.mobile && (
                                                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                                            {r.user.mobile}
                                                        </span>
                                                    )}
                                                </div>
                                                {r.comment && (
                                                    <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                                                        {r.comment}
                                                    </p>
                                                )}
                                                {r.createdAt && (
                                                    <p className="mt-1 text-[10px] text-zinc-400 dark:text-zinc-500">
                                                        {new Date(r.createdAt).toLocaleString("fa-IR")}
                                                    </p>
                                                )}
                                                {Array.isArray(r.replies) && r.replies.length > 0 && (
                                                    <div className="mt-2 space-y-1 rounded-md bg-zinc-50 p-2 text-[11px] dark:bg-zinc-900/60">
                                                        <p className="font-medium text-zinc-700 dark:text-zinc-200">
                                                            پاسخ‌ها
                                                        </p>
                                                        <ul className="space-y-1">
                                                            {r.replies.map((reply) => (
                                                                <li
                                                                    key={reply.id}
                                                                    className="border-r-2 border-zinc-200 pr-2 dark:border-zinc-700"
                                                                >
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <span className="text-[10px] font-medium text-zinc-700 dark:text-zinc-200">
                                                                            پاسخ
                                                                        </span>
                                                                        {reply.createdAt && (
                                                                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                                                                                {new Date(reply.createdAt).toLocaleString("fa-IR")}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {reply.comment && (
                                                                        <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                                                                            {reply.comment}
                                                                        </p>
                                                                    )}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
