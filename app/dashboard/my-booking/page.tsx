"use client";

import { toast } from "sonner";
import {
    CalendarDays,
    Clock,
    Phone,
    User,
    XCircle,
    CheckCircle2,
    Loader2,
    CalendarClock,
} from "lucide-react";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    type Booking,
    useMyBookingsQuery,
    useCancelMyBookingMutation,
} from "@/lib/queries/bookings";
import { useMeQuery } from "@/lib/queries/me";
import RescheduleDialog from "@/components/booking/RescheduleDialog";

const STATUS_MAP: Record<string, { label: string; className: string }> = {
    PENDING: {
        label: "در انتظار",
        className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    },
    CONFIRMED: {
        label: "تایید شده",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
    },
    CANCELED: {
        label: "لغو شده",
        className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    },
    CANCELED_BY_USER: {
        label: "لغو توسط مشتری",
        className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    },
    CANCELED_BY_SALON: {
        label: "لغو توسط سالن",
        className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    },
    RESCHEDULED: {
        label: "جابجا شده",
        className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    },
    NO_SHOW: {
        label: "عدم حضور",
        className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    },
};

function StatusBadge({ status }: { status: string }) {
    const info = STATUS_MAP[status] ?? {
        label: status,
        className: "bg-zinc-100 text-zinc-600",
    };
    return (
        <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${info.className}`}
        >
            {info.label}
        </span>
    );
}

function maskMobile(m: string) {
    if (m.length >= 7) return `${m.slice(0, 4)}***${m.slice(-2)}`;
    return m;
}


export function BookingCard({
    booking,
    onConfirm,
    onCancel,
    onCancelBack,
    confirmLoading,
    cancelLoading,
}: {
    booking: Booking;
    onConfirm: (id: string) => void;
    onCancel: (id: string) => void;
    onCancelBack: (id: string) => void;
    confirmLoading: boolean;
    cancelLoading: boolean;
}) {
    const dateStr = booking.date
        ? new Date(booking.date).toLocaleDateString("fa-IR", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
        })
        : "";

    const canAct =
        booking.status === "PENDING" || booking.status === "CONFIRMED";

    return (
        <Card dir="rtl">
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <User className="size-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{booking.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="size-3" />
                        <span dir="ltr">{maskMobile(booking.customerMobile)}</span>
                    </div>
                </div>
                <StatusBadge status={booking.status} />
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
                {booking.service && (
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">خدمات:</span>
                        <span className="font-medium">{booking.service.name}</span>
                        {booking.service.durationMinutes && (
                            <Badge variant="secondary" className="gap-1 text-[10px]">
                                <Clock className="size-2.5" />
                                {booking.service.durationMinutes}د
                            </Badge>
                        )}
                    </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                    <CalendarDays className="size-3.5 text-muted-foreground" />
                    <span>{dateStr}</span>
                    <Badge variant="outline" className="gap-1 text-xs">
                        <Clock className="size-3" />
                        {booking.startTime} - {booking.endTime}
                    </Badge>
                </div>
                {canAct ? (
                    <>
                        <Separator className="my-2" />
                        {/*
                          با استفاده از flex-wrap و grid می‌توانیم ۳ دکمه را به خوبی جا دهیم.
                          تغییر ساختار کانتینر دکمه‌ها برای مدیریت بهتر فضای ریسپانسیو
                        */}
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">

                            {/* اضافه شدن کامپوننت تغییر زمان */}
                            <RescheduleDialog booking={booking}>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex-1 gap-1"
                                >
                                    <CalendarClock className="size-3.5" />
                                    تغییر زمان
                                </Button>
                            </RescheduleDialog>

                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        disabled={cancelLoading}
                                        className="flex-1 gap-1"
                                    >
                                        {cancelLoading ? (
                                            <Loader2 className="size-3.5 animate-spin" />
                                        ) : (
                                            <XCircle className="size-3.5" />
                                        )}
                                        لغو
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent dir="rtl">
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>لغو نوبت</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            آیا از لغو نوبت {booking.customerName} اطمینان دارید؟
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>انصراف</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => onCancel(booking.id)}>
                                            بله، لغو کن
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </>
                ) : (
                    <>
                        {/* <Separator className="my-2" /> */}
                        <div className="flex gap-2">
                            {/*
                                در حالت لغو شده (وضعیت غیر PENDING و غیر CONFIRMED)،
                                دکمه‌های تایید و برگرداندن نوبت نمایش داده می‌شوند.
                            */}
                            {/* {booking.status === "PENDING" && (
                                <Button
                                    size="sm"
                                    variant="default"
                                    disabled={confirmLoading}
                                    onClick={() => onConfirm(booking.id)}
                                    className="flex-1 gap-1"
                                >
                                    {confirmLoading ? (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                        <CheckCircle2 className="size-3.5" />
                                    )}
                                    تایید
                                </Button>
                            )} */}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

export default function BookingsPage() {
    const { data: user, isLoading } = useMeQuery();

    const {
        data: bookings,
        isLoading: bookingsLoading,
        isError: bookingsError,
    } = useMyBookingsQuery();

    const cancelMutation = useCancelMyBookingMutation();

    // به‌روزرسانی هندلر لغو نوبت
    const handleCancel = (bookingId: string) => {
        // بررسی وجود شماره موبایل
        if (!user?.mobile) {
            toast.error("شماره موبایل شما یافت نشد. لطفا مجددا وارد شوید.");
            return;
        }

        // ارسال درخواست همراه با آیدی و شماره موبایل در قالب آبجکت
        cancelMutation.mutate(
            {
                bookingId,
                data: { customerMobile: user.mobile }
            },
            {
                onSuccess: () => toast.success("نوبت شما با موفقیت لغو شد"),
                onError: (err) => toast.error((err as Error).message || "خطا در لغو نوبت"),
            }
        );
    };


    const sorted = bookings
        ? [...bookings].sort(
            (a, b) =>
                new Date(b.date).getTime() - new Date(a.date).getTime() ||
                b.startTime.localeCompare(a.startTime)
        )
        : [];

    return (
        <div className="p-4 sm:p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>نوبت‌ها</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="mb-6 space-y-4">
                <div>
                    <h1 className="text-lg font-semibold">مدیریت نوبت‌ها</h1>
                    <p className="text-sm text-muted-foreground">
                        نوبت‌های سالن‌های خود را مشاهده، تایید یا لغو کنید.
                    </p>
                </div>

                {/* Filters */}
                {/* <div className="flex flex-wrap items-center gap-3" dir="rtl">
                    <div className="flex items-center gap-1.5">
                        <Filter className="size-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">فیلترها:</span>
                    </div>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger size="sm" className="w-auto min-w-[120px]">
                            <SelectValue placeholder="همه وضعیت‌ها" />
                        </SelectTrigger>
                        <SelectContent dir="rtl">
                            <SelectItem value="ALL">همه</SelectItem>
                            <SelectItem value="PENDING">در انتظار</SelectItem>
                            <SelectItem value="CONFIRMED">تایید شده</SelectItem>
                            <SelectItem value="CANCELED_BY_USER">لغو توسط مشتری</SelectItem>
                            <SelectItem value="CANCELED_BY_SALON">لغو توسط سالن</SelectItem>
                            <SelectItem value="NO_SHOW">عدم حضور</SelectItem>
                        </SelectContent>
                    </Select>
                </div> */}
            </div>

            {/* Content */}
            {bookingsLoading && isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-xl" />
                    ))}
                </div>
            ) : bookingsError ? (
                <Card>
                    <CardContent className="py-8 text-center">
                        <p className="text-sm text-destructive">
                            خطا در دریافت نوبت‌ها. لطفاً بعداً تلاش کنید.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    <p className="text-xs text-muted-foreground" dir="rtl">
                        {sorted.length} نوبت
                    </p>
                    {sorted.map((b) => (
                        <BookingCard
                            key={b.id}
                            booking={b}
                            onConfirm={() => { }}
                            onCancel={handleCancel}
                            onCancelBack={() => { }}
                            confirmLoading={false}
                            cancelLoading={
                                cancelMutation.isPending
                            }
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
