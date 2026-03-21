"use client";

import { useEffect, useState } from "react";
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
import { buttonVariants, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
    Sparkles,
    Wallet,
    TrendingUp,
    ArrowLeft,
    CheckCircle2,
} from "lucide-react";

// --- Mock Data (تا زمانی که بک‌اند آماده شود) ---
const mockRevenue = "۱۲,۵۰۰,۰۰۰";


export default function DashboardPage() {
    const { data: user, isLoading, isError } = useMeQuery();
    const stats = useStatsStore((s) => s.stats);
    const { data: salons, isLoading: salonsLoading } = useMySalonsQuery();

    const hasSalon = stats.activeSalons > 0 || (!!salons && salons.length > 0);
    const primarySalon = salons && salons.length > 0 ? salons[0] : null;
    const setStats = useStatsStore((s) => s.setStats);

    const { data: bookings, isLoading: isLoadingBookings } = useSalonBookingsQuery(primarySalon?.id);
    // const mockNextAppointments = bookings?.filter((data, i) => {
    //     return { id: i, customer: data.customerName, service: data.service?.name, time: data.service?.durationMinutes, staff: data.customerMobile, status: data.status }
    // });
    // AI Simulator State
    // const [aiInput, setAiInput] = useState("");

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

    // هندلر برای شبیه‌سازی هوش مصنوعی
    // const handleAiSubmit = (e: React.FormEvent) => {
    //     e.preventDefault();
    //     if (!aiInput.trim()) return;

    //     setIsProcessingAi(true);
    //     setAiSuccessMessage("");

    //     // شبیه‌سازی ریکوئست به API هوش مصنوعی
    //     setTimeout(() => {
    //         setIsProcessingAi(false);
    //         setAiSuccessMessage("اطلاعات با موفقیت در سیستم حسابداری ثبت شد.");
    //         setAiInput("");

    //         // پاک کردن پیام موفقیت بعد از 3 ثانیه
    //         setTimeout(() => setAiSuccessMessage(""), 3000);
    //     }, 1500);
    // };

    return (
        <div className="p-6 w-full space-y-8 mx-auto">
            {/* هدر و مسیر کاربر */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Breadcrumb className="mb-2">
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>میز کار</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                        سلام، {user?.name?.split(" ")[0] || "همکار عزیز"} 👋
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        خلاصه‌ای از وضعیت امروز سالن «{primarySalon?.name || "شما"}»
                    </p>
                </div>

                {/* دکمه عملیات سریع (رزرو جدید دستی) */}
                {hasSalon && (
                    <Link href="/dashboard/bookings/new" className={cn(buttonVariants({ variant: "default" }))}>
                        <PlusCircle className="ml-2 h-4 w-4" />
                        نوبت جدید
                    </Link>
                )}
            </div>

            {isLoading && isLoadingBookings ? (
                <div className="w-full space-y-6">
                    <div className="grid gap-4 md:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-32 rounded-xl" />
                        ))}
                    </div>
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                </div>
            ) : isError ? (
                <Alert variant="destructive">
                    <AlertTitle>خطا در دریافت اطلاعات</AlertTitle>
                    <AlertDescription>مشکلی در ارتباط با سرور پیش آمده است.</AlertDescription>
                </Alert>
            ) : !hasSalon && !salonsLoading ? (
                // Empty State (همان کدی که داشتی با کمی استایل بهتر)
                <section className="mt-10 w-full flex flex-1 flex-col items-center justify-center gap-6 text-center">
                    <Card className="border-dashed bg-muted/40">
                        <CardHeader>
                            <CardTitle>هنوز سالنی ثبت نکرده‌اید</CardTitle>
                            <CardDescription>
                                ابتدا سالن خود را ثبت کنید.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center flex-col gap-4" dir="rtl">
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                بعد از ثبت سالن، لیست و مدیریت همه سالن‌ها در این صفحه نمایش داده می‌شود.
                            </p>
                            <Button asChild>
                                <Link href="/dashboard/salons/new">ایجاد سالن جدید</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </section>
            ) : (
                <>
                    {/* ردیف اول: کارت‌های آمار سریع (Stat Cards) */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">درآمد امروز (تخمین)</CardTitle>
                                <Wallet className="h-4 w-4 text-emerald-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{mockRevenue} <span className="text-sm font-normal text-zinc-500">تومان</span></div>
                                <p className="text-xs text-emerald-600 flex items-center mt-1">
                                    <TrendingUp className="h-3 w-3 ml-1" />
                                    +۱۵٪ نسبت به دیروز
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">نوبت‌های امروز</CardTitle>
                                <Calendar className="h-4 w-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.todayBookings} <span className="text-sm font-normal text-zinc-500">نفر</span></div>
                                <p className="text-xs text-zinc-500 mt-1">
                                    {stats.upcomingBookings} نوبت پیش‌رو در این هفته
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">ظرفیت اشغال شده</CardTitle>
                                <Clock className="h-4 w-4 text-orange-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">۸۵٪</div>
                                <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-2 rounded-full mt-2">
                                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">پروفایل شما</CardTitle>
                                <Avatar className="h-6 w-6">
                                    <AvatarImage src="" alt="" />
                                    <AvatarFallback className="text-xs">{user?.name?.slice(0, 2) ?? "؟"}</AvatarFallback>
                                </Avatar>
                            </CardHeader>
                            <CardContent>
                                <div className="text-sm font-bold truncate">{user?.mobile}</div>
                                <p className="text-xs text-zinc-500 mt-1 truncate">{primarySalon?.name || "بدون سالن"}</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* ردیف سوم: تایم‌لاین و دسترسی‌های سریع */}
                    <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-3">

                        {/* ستون راست/وسط: لیست نوبت‌های امروز (بزرگتر) */}
                        <Card className="md:col-span-2">
                            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
                                <div>
                                    <CardTitle className="text-lg">نوبت‌های پیش‌رو (امروز)</CardTitle>
                                    <CardDescription>برنامه زنده سالن</CardDescription>
                                </div>
                                <Link href="/dashboard/bookings" className="text-sm text-primary flex items-center hover:underline">
                                    همه نوبت‌ها
                                    <ArrowLeft className="h-4 w-4 mr-1" />
                                </Link>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y">
                                    {bookings?.map((apt) => (
                                        <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="text-center font-bold text-lg w-16 text-zinc-700 dark:text-zinc-300">
                                                    {apt.startTime}
                                                </div>
                                                <div className="h-10 w-px bg-zinc-200 dark:bg-zinc-800"></div>
                                                <div>
                                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">{apt.customerName}</p>
                                                    <p className="text-sm text-zinc-500 flex items-center gap-2 mt-1">
                                                        <span>{apt.startTime}</span>
                                                        <span className="w-1 h-1 rounded-full bg-zinc-300"></span>
                                                        <span>آرایشگر: {apt.salon?.name.split(" ")[1]}</span>
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge
                                                variant={apt.status === "CONFIRMED" ? "default" : apt.status === "PENDING" ? "secondary" : "outline"}
                                            >
                                                {apt.status === "CONFIRMED" ? "تایید شده" : apt.status === "CANCELED_BY_USER" ? "کنسل کرد" : "کنسل شده"}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* ستون چپ: دسترسی‌های سریع (کوچکتر و جمع‌وجور) */}
                        <Card>
                            <CardHeader className="pb-4 border-b">
                                <CardTitle className="text-lg">دسترسی سریع</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <Link href="/dashboard/services" className="flex flex-col items-center justify-center p-4 rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800 transition-colors gap-2 text-center">
                                        <Scissors className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                                        <span className="text-xs font-medium">خدمات</span>
                                    </Link>
                                    <Link href="/dashboard/working-hours" className="flex flex-col items-center justify-center p-4 rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800 transition-colors gap-2 text-center">
                                        <Clock className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                                        <span className="text-xs font-medium">ساعات کاری</span>
                                    </Link>
                                    <Link href="/dashboard/salons" className="flex flex-col items-center justify-center p-4 rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800 transition-colors gap-2 text-center">
                                        <Building2 className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                                        <span className="text-xs font-medium">مدیریت سالن</span>
                                    </Link>
                                    <Link href="/dashboard/reviews" className="flex flex-col items-center justify-center p-4 rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800 transition-colors gap-2 text-center">
                                        <Star className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                                        <span className="text-xs font-medium">نظرات</span>
                                    </Link>
                                </div>

                                <div className="mt-4">
                                    <Link href="/dashboard/subscriptions" className={cn(buttonVariants({ variant: "outline", className: "w-full" }))}>
                                        <CreditCard className="ml-2 h-4 w-4" />
                                        ارتقاء اشتراک
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>

                    </div>
                </>
            )}
            {/* <Link href={'/onboarding'}>Onboarding</Link> */}
        </div>
    );
}
