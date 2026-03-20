// components/explore/LocationErrorBanner.tsx
"use client";

interface LocationErrorBannerProps {
    error: "PERMISSION_DENIED" | "POSITION_UNAVAILABLE" | "TIMEOUT" | "UNSUPPORTED" | null;
    onRetry?: () => void;
}

const ERROR_MESSAGES = {
    PERMISSION_DENIED: {
        title: "دسترسی به موقعیت رد شد",
        desc: "برای نمایش سالن‌های نزدیک، دسترسی موقعیت مکانی را در تنظیمات مرورگر فعال کنید.",
        canRetry: false,
    },
    POSITION_UNAVAILABLE: {
        title: "موقعیت مکانی در دسترس نیست",
        desc: "مرورگر نتوانست موقعیت شما را تشخیص دهد. لطفاً دوباره تلاش کنید.",
        canRetry: true,
    },
    TIMEOUT: {
        title: "زمان دریافت موقعیت تمام شد",
        desc: "دریافت موقعیت طول کشید. اتصال اینترنت را بررسی کنید.",
        canRetry: true,
    },
    UNSUPPORTED: {
        title: "مرورگر پشتیبانی نمی‌کند",
        desc: "مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.",
        canRetry: false,
    },
};

export default function LocationErrorBanner({ error, onRetry }: LocationErrorBannerProps) {
    if (!error) return null;

    const info = ERROR_MESSAGES[error];

    return (
        <div className="flex items-start gap-3 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm dark:border-yellow-900/40 dark:bg-yellow-950/30">
            <span className="mt-0.5 text-yellow-500">⚠️</span>
            <div className="flex-1 min-w-0">
                <p className="font-medium text-yellow-800 dark:text-yellow-300">{info.title}</p>
                <p className="mt-0.5 text-yellow-700 dark:text-yellow-400">{info.desc}</p>
            </div>
            {info.canRetry && onRetry && (
                <button
                    onClick={onRetry}
                    className="shrink-0 rounded-lg bg-yellow-100 px-3 py-1.5 text-xs font-semibold text-yellow-800 transition hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:hover:bg-yellow-900"
                >
                    تلاش مجدد
                </button>
            )}
        </div>
    );
}
