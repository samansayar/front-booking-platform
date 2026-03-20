// hooks/useLocationErrorToast.ts
"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type LocationError = "PERMISSION_DENIED" | "POSITION_UNAVAILABLE" | "TIMEOUT" | "UNSUPPORTED" | null;

const ERROR_MESSAGES = {
    PERMISSION_DENIED: {
        title: "دسترسی به موقعیت رد شد",
        desc: "دسترسی موقعیت مکانی را در تنظیمات مرورگر فعال کنید.",
        canRetry: false,
    },
    POSITION_UNAVAILABLE: {
        title: "موقعیت مکانی در دسترس نیست",
        desc: "مرورگر نتوانست موقعیت شما را تشخیص دهد.",
        canRetry: true,
    },
    TIMEOUT: {
        title: "زمان دریافت موقعیت تمام شد",
        desc: "اتصال اینترنت را بررسی کنید.",
        canRetry: true,
    },
    UNSUPPORTED: {
        title: "مرورگر پشتیبانی نمی‌کند",
        desc: "مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.",
        canRetry: false,
    },
};

export function useLocationErrorToast(error: LocationError, onRetry?: () => void) {
    useEffect(() => {
        if (!error) return;

        const info = ERROR_MESSAGES[error];

        toast.warning(info.title, {
            description: info.desc,
            duration: info.canRetry ? Infinity : 5000,
            action: info.canRetry && onRetry
                ? { label: "تلاش مجدد", onClick: onRetry }
                : undefined,
        });
    }, [error]);
}
