// Booking sheet این کامپوننت طوری پیاده سازی شده که فقط ساعت کاری مدیر سالن را نمایش میدهد ولی ساعت کاری نیرو هارو هم باید نمایش دهد تا کاربر به عنوان مشتری بتواند انتخاب کند. بعد از انتخاب خدمات باید انتخاب کند که پیش چه کسی باید برود: مدیر یا نیرویه انتخاب شده.
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
    CalendarDays,
    Clock,
    User,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    Loader2,
} from "lucide-react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DatePickerPersian } from "@/components/ui/date-picker-persian";
import { SlotPicker } from "@/components/booking/slot-picker";
import { useBookingStore } from "@/lib/store/booking-store";
import { useAvailableSlotsQuery, useCreateBookingMutation } from "@/lib/queries/bookings";
import { useMeQuery } from "@/lib/queries/me";
import { useAuthStore } from "@/lib/store/auth-store";

const MOBILE_REGEX = /^09\d{9}$/;

function StepIndicator({ current }: { current: number }) {
    const steps = [
        { label: "تاریخ و ساعت", icon: CalendarDays },
        { label: "اطلاعات شما", icon: User },
        { label: "تایید نهایی", icon: CheckCircle2 },
    ];

    return (
        <div className="flex items-center justify-center gap-2">
            {steps.map((s, i) => (
                <div key={i} className="flex items-center gap-1.5">
                    <div
                        className={`flex size-6 items-center justify-center rounded-full text-xs transition-colors ${i <= current
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                            }`}
                    >
                        {i + 1}
                    </div>
                    <span
                        className={`hidden text-xs sm:inline ${i <= current ? "text-foreground" : "text-muted-foreground"
                            }`}
                    >
                        {s.label}
                    </span>
                    {i < steps.length - 1 && (
                        <ArrowLeft className="mx-1 size-3 text-muted-foreground" />
                    )}
                </div>
            ))}
        </div>
    );
}

function DateTimeStep() {
    const { salonId, serviceId, date, startTime, setDate, setSlot, setStep } =
        useBookingStore();
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        date ? new Date(date + "T00:00:00") : undefined
    );

    const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : undefined;

    const {
        data: availability,
        isLoading,
        isError,
    } = useAvailableSlotsQuery(salonId, dateStr, serviceId);

    const handleDateSelect = (d: Date | undefined) => {
        if (!d) return;
        setSelectedDate(d);
        const formatted = format(d, "yyyy-MM-dd");
        setDate(formatted);
        setSlot("");
    };

    const handleNext = () => {
        if (!date || !startTime) {
            toast.error("لطفاً تاریخ و ساعت را انتخاب کنید");
            return;
        }
        setStep("info");
    };

    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="mb-2 text-sm font-medium text-foreground">انتخاب تاریخ</p>
                <div className="mx-auto ">
                    <DatePickerPersian
                        value={selectedDate}
                        onChange={handleDateSelect}
                        calendarProps={{
                            disabled: (d) => d < new Date(new Date().setHours(0, 0, 0, 0)),
                            className: "rounded-xl border",
                        }}
                    />
                </div>
            </div>
            {dateStr && (
                <>
                    <Separator />
                    <div>
                        <p className="mb-2 text-sm font-medium text-foreground">
                            ساعات موجود - {new Date(dateStr + "T00:00:00").toLocaleDateString("fa-IR")}
                        </p>
                        <SlotPicker
                            slots={availability?.slots}
                            isLoading={isLoading}
                            isError={isError}
                            selectedSlot={startTime}
                            onSelect={setSlot}
                        />
                    </div>
                </>
            )}
            <Button onClick={handleNext} disabled={!date || !startTime} className="w-full">
                مرحله بعد
                <ArrowLeft className="mr-1 size-4" />
            </Button>
        </div>
    );
}

function InfoStep() {
    const { customerName, customerMobile, setCustomerInfo, setStep } =
        useBookingStore();
    const { user: me } = useAuthStore();
    console.log({me})
    const [name, setName] = useState(customerName || me?.name || "");
    const [mobile, setMobile] = useState(customerMobile || me?.mobile || "");
    const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
    const validate = () => {
        const e: typeof errors = {};
        if (!name.trim() || name.trim().length < 2)
            e.name = "نام باید حداقل ۲ حرف باشد";
        if (!MOBILE_REGEX.test(mobile))
            e.mobile = "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleNext = () => {
        if (!validate()) return;
        setCustomerInfo(name.trim(), mobile.trim());
        setStep("confirm");
    };

    return (
        <div className="flex flex-col gap-4" dir="rtl">
            <div className="space-y-3">
                <div>
                    <Label htmlFor="customer-name">نام و نام خانوادگی</Label>
                    <Input
                        id="customer-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثال: علی محمدی"
                        className="mt-1"
                    />
                    {errors.name && (
                        <p className="mt-1 text-xs text-destructive">{errors.name}</p>
                    )}
                </div>
                <div>
                    <Label htmlFor="customer-mobile">شماره موبایل</Label>
                    <Input
                        id="customer-mobile"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="09123456789"
                        type="tel"
                        dir="ltr"
                        className="mt-1"
                    />
                    {errors.mobile && (
                        <p className="mt-1 text-xs text-destructive">{errors.mobile}</p>
                    )}
                </div>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep("datetime")} className="flex-1">
                    <ArrowRight className="ml-1 size-4" />
                    بازگشت
                </Button>
                <Button onClick={handleNext} className="flex-1">
                    مرحله بعد
                    <ArrowLeft className="mr-1 size-4" />
                </Button>
            </div>
        </div>
    );
}

function ConfirmStep() {
    const store = useBookingStore();
    const createMutation = useCreateBookingMutation();

    const handleConfirm = () => {
        createMutation.mutate(
            {
                salonId: store.salonId,
                serviceId: store.serviceId,
                date: store.date,
                startTime: store.startTime,
                customerName: store.customerName,
                customerMobile: store.customerMobile,
            },
            {
                onSuccess: (data) => {
                    store.setBookingId(data.id);
                    store.setStep("done");
                    toast.success("نوبت شما با موفقیت ثبت شد");
                },
                onError: (err) => {
                    const error = err as Error & { status?: number };
                    if (error.status === 409) {
                        toast.error("این ساعت همین الان رزرو شد. لطفاً ساعت دیگری انتخاب کنید.");
                        store.setStep("datetime");
                    } else if (error.status === 403) {
                        toast.error(
                            error.message || "حساب شما موقتاً برای رزرو جدید محدود شده است."
                        );
                    } else {
                        toast.error(error.message || "خطا در ثبت نوبت");
                    }
                },
            }
        );
    };

    const dateDisplay = store.date
        ? new Date(store.date + "T00:00:00").toLocaleDateString("fa-IR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "";

    return (
        <div className="flex flex-col gap-4" dir="rtl">
            <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">سالن</span>
                    <span className="text-sm font-medium">{store.salonName}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">خدمات</span>
                    <span className="text-sm font-medium">{store.serviceName}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">تاریخ</span>
                    <span className="text-sm font-medium">{dateDisplay}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">ساعت</span>
                    <Badge variant="secondary" className="gap-1">
                        <Clock className="size-3" />
                        {store.startTime}
                    </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">نام</span>
                    <span className="text-sm font-medium">{store.customerName}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">موبایل</span>
                    <span className="text-sm font-medium" dir="ltr">
                        {store.customerMobile}
                    </span>
                </div>
                {store.servicePrice > 0 && (
                    <>
                        <Separator />
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">هزینه</span>
                            <span className="text-sm font-semibold">
                                {store.servicePrice.toLocaleString("fa-IR")} تومان
                            </span>
                        </div>
                    </>
                )}
            </div>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => store.setStep("info")} className="flex-1">
                    <ArrowRight className="ml-1 size-4" />
                    بازگشت
                </Button>
                <Button
                    onClick={handleConfirm}
                    disabled={createMutation.isPending}
                    className="flex-1"
                >
                    {createMutation.isPending ? (
                        <>
                            <Loader2 className="ml-1 size-4 animate-spin" />
                            در حال ثبت...
                        </>
                    ) : (
                        "تایید و ثبت نوبت"
                    )}
                </Button>
            </div>
        </div>
    );
}

function DoneStep() {
    const store = useBookingStore();

    const dateDisplay = store.date
        ? new Date(store.date + "T00:00:00").toLocaleDateString("fa-IR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "";

    return (
        <div className="flex flex-col items-center gap-4 py-4 text-center" dir="rtl">
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                <CheckCircle2 className="size-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
                <h3 className="text-lg font-semibold text-foreground">نوبت شما ثبت شد!</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    اطلاعات نوبت شما به شرح زیر است
                </p>
            </div>
            <div className="w-full space-y-2 rounded-xl border bg-muted/30 p-4 text-right text-sm">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">سالن</span>
                    <span className="font-medium">{store.salonName}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">خدمات</span>
                    <span className="font-medium">{store.serviceName}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">تاریخ</span>
                    <span className="font-medium">{dateDisplay}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">ساعت</span>
                    <span className="font-medium">{store.startTime}</span>
                </div>
            </div>
            <Button onClick={() => store.closeSheet()} className="w-full">
                بستن
            </Button>
        </div>
    );
}

export function BookingSheet() {
    const { open, closeSheet, step, serviceName } = useBookingStore();

    const stepIndex =
        step === "datetime" ? 0 : step === "info" ? 1 : step === "confirm" ? 2 : 2;

    return (
        <Sheet open={open} onOpenChange={(o) => !o && closeSheet()}>
            <SheetContent
                side="bottom"
                className="max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:max-w-lg sm:mx-auto"
            >
                <SheetHeader>
                    <SheetTitle>رزرو نوبت</SheetTitle>
                    <SheetDescription>
                        {serviceName && `خدمات: ${serviceName}`}
                    </SheetDescription>
                </SheetHeader>
                {step !== "done" && (
                    <div className="px-4 pb-2">
                        <StepIndicator current={stepIndex} />
                    </div>
                )}
                <div className="px-4 pb-4">
                    {step === "datetime" && <DateTimeStep />}
                    {step === "info" && <InfoStep />}
                    {step === "confirm" && <ConfirmStep />}
                    {step === "done" && <DoneStep />}
                </div>
            </SheetContent>
        </Sheet>
    );
}
