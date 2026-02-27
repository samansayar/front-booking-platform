"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useMeQuery } from "@/lib/queries/me";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { useStatsStore } from "@/lib/store/stats-store";
import { useSalonBookingsQuery } from "@/lib/queries/bookings";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Building2,
  PlusCircle,
  Scissors,
  Calendar,
  Clock,
  Coffee,
  Star,
  CreditCard,
  User,
} from "lucide-react";

export default function DashboardPage() {
  const { data: user, isLoading, isError, error } = useMeQuery();
  const stats = useStatsStore((s) => s.stats);
  const {
    data: salons,
    isLoading: salonsLoading,
    isError: _salonsError,
  } = useMySalonsQuery();
  const hasSalon = stats.activeSalons > 0 || (!!salons && salons.length > 0);
  const primarySalon = salons && salons.length > 0 ? salons[0] : null;
  const setStats = useStatsStore((s) => s.setStats);

  const { data: bookings } = useSalonBookingsQuery(primarySalon?.id);

  useEffect(() => {
    if (!bookings || !salons) return;
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayBookings = bookings.filter(
      (b) =>
        b.date.slice(0, 10) === todayStr &&
        (b.status === "PENDING" || b.status === "CONFIRMED")
    ).length;
    const upcomingBookings = bookings.filter(
      (b) =>
        new Date(b.date) >= new Date(todayStr) &&
        (b.status === "PENDING" || b.status === "CONFIRMED")
    ).length;
    setStats({
      todayBookings,
      upcomingBookings,
      activeSalons: salons.filter((s) => s.isActive !== false).length,
    });
  }, [bookings, salons, setStats]);

  return (
    <div className="p-6">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>خلاصه</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          داشبورد سالن
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          خلاصه‌ای از وضعیت نوبت‌ها و اطلاعات حساب شما.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Spinner className="h-4 w-4" />
            <span className="text-sm text-zinc-500">در حال بارگذاری...</span>
          </div>
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertTitle>خطا در دریافت اطلاعات</AlertTitle>
          <AlertDescription>
            {(error as Error).message === "UNAUTHORIZED"
              ? "لطفاً دوباره وارد شوید."
              : "اتصال به سرور برقرار نشد یا خطا در دریافت اطلاعات کاربر."}
          </AlertDescription>
        </Alert>
      ) : !hasSalon && !salonsLoading ? (
        <section className="mt-10 flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <Card className="w-full max-w-md border-dashed bg-muted/40">
            <CardHeader>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Building2 className="h-6 w-6" />
              </div>
              <CardTitle>هنوز سالنی ثبت نکرده‌اید</CardTitle>
              <CardDescription>
                برای شروع استفاده از سیستم نوبت‌دهی، ابتدا سالن خود را ثبت کنید.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-3">
              <Link
                href="/dashboard/salons/new"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "inline-flex items-center gap-2"
                )}
              >
                <PlusCircle className="h-4 w-4" />
                ثبت اولین سالن
              </Link>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                بعد از ثبت سالن، خلاصه‌ی نوبت‌ها و گزارش‌ها در این صفحه نمایش داده
                می‌شود.
              </p>
            </CardContent>
          </Card>
        </section>
      ) : (
        <section className="space-y-8">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="" alt="" />
                  <AvatarFallback>
                    {user?.name?.slice(0, 2) ?? user?.mobile?.slice(-2) ?? "؟"}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <CardTitle className="text-base">کاربر</CardTitle>
                  <CardDescription>پروفایل شما</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {user?.name ?? "بدون نام"}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {user?.mobile ?? "نامشخص"}
                </p>
                <Link
                  href="/dashboard/profile"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-3 inline-flex"
                  )}
                >
                  <User className="h-3.5 w-3.5 ml-1" />
                  پروفایل من
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="space-y-0 pb-2">
                <CardTitle className="text-base">وضعیت امروز</CardTitle>
                <CardDescription>نوبت‌ها و ظرفیت</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {stats.todayBookings > 0
                    ? `${stats.todayBookings} نوبت امروز`
                    : "تقویم و نوبت‌ها در بخش نوبت‌ها نمایش داده می‌شود."}
                </p>
                {(stats.capacityPercent != null ||
                  stats.upcomingBookings > 0) && (
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {stats.capacityPercent != null &&
                      `${stats.capacityPercent}٪ ظرفیت`}
                    {stats.capacityPercent != null &&
                      stats.upcomingBookings > 0 &&
                      " · "}
                    {stats.upcomingBookings > 0 &&
                      `${stats.upcomingBookings} نوبت پیش‌رو`}
                  </p>
                )}
                <Link
                  href="/dashboard/bookings"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-3 inline-flex"
                  )}
                >
                  <Calendar className="h-3.5 w-3.5 ml-1" />
                  نوبت‌ها
                </Link>
              </CardContent>
            </Card>
            {primarySalon && (
              <Card>
                <CardHeader className="space-y-1">
                  <CardTitle className="text-base">سالن شما</CardTitle>
                  <CardDescription>
                    {primarySalon.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs" dir="rtl">
                  <p className="text-zinc-600 dark:text-zinc-300">
                    {(primarySalon.city ?? "شهر نامشخص") +
                      (primarySalon.address ? `، ${primarySalon.address}` : "")}
                  </p>
                  {typeof primarySalon.isActive === "boolean" && (
                    <p className="text-[11px]">
                      وضعیت نوبت‌گیری:{" "}
                      <span
                        className={
                          primarySalon.isActive
                            ? "text-emerald-600 dark:text-emerald-300"
                            : "text-zinc-500 dark:text-zinc-400"
                        }
                      >
                        {primarySalon.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </p>
                  )}
                  <Link
                    href="/dashboard/salons"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "mt-2 inline-flex"
                    )}
                  >
                    <Building2 className="h-3.5 w-3.5 ml-1" />
                    مدیریت سالن‌ها
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/dashboard/salons">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Building2 className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">سالن‌های من</CardTitle>
                  <CardDescription>مشاهده و مدیریت سالن‌های شما</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/salons/new">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <PlusCircle className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">ایجاد سالن</CardTitle>
                  <CardDescription>ثبت سالن جدید برای سیستم نوبت‌دهی</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/services">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Scissors className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">خدمات من</CardTitle>
                  <CardDescription>لیست و مدیریت خدمات سالن‌های شما</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/services/new">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <PlusCircle className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">ایجاد خدمات</CardTitle>
                  <CardDescription>
                    افزودن خدمت به سالن (POST /api/v1/salons/:salonId/services)
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/bookings">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Calendar className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">نوبت‌ها</CardTitle>
                  <CardDescription>لیست و مدیریت نوبت‌های ثبت‌شده</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/working-hours">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Clock className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">ساعات کاری</CardTitle>
                  <CardDescription>تنظیم روزها و ساعات کاری سالن</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/break-times">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Coffee className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">زمان استراحت</CardTitle>
                  <CardDescription>تعریف و مدیریت زمان‌های استراحت و تعطیلی</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/reviews">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <Star className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">نظرات</CardTitle>
                  <CardDescription>مشاهده و مدیریت نظرات مشتریان سالن</CardDescription>
                </CardHeader>
              </Card>
            </Link>
            <Link href="/dashboard/subscriptions">
              <Card className="transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                <CardHeader className="pb-2">
                  <CreditCard className="h-8 w-8 text-zinc-500" />
                  <CardTitle className="text-base">اشتراک</CardTitle>
                  <CardDescription>مشاهده و مدیریت وضعیت اشتراک سالن</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
