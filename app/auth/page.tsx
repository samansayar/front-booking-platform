"use client";

import { FormEvent, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/store/auth-store";
import { API_BASE_URL } from "@/lib/api";
import { toast } from "sonner";

type Step = "mobile" | "otp";

async function requestOtp(mobile: string) {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
    });
    if (!res.ok) {
        const err: { status: number } = { status: res.status };
        throw err;
    }
}

type VerifyOtpSuccess = {
    access_token?: string;
    accessToken?: string;
    token?: string;
    user?: { id: string; mobile?: string; role?: string, name?: string };
};

async function verifyOtp(mobile: string, code: string) {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code }),
    });
    const data = (await res.json()) as VerifyOtpSuccess;
    const token =
        data.access_token ?? data.accessToken ?? data.token;
    if (!res.ok || !token) {
        const err: { status: number } = { status: res.status };
        throw err;
    }
    return { token, user: data.user ?? null };
}

export default function AuthPage() {
    const router = useRouter();
    const setToken = useAuthStore((s) => s.setToken);

    const [step, setStep] = useState<Step>("mobile");
    const [mobile, setMobile] = useState("");
    const [otp, setOtp] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);

    const requestOtpMutation = useMutation({
        mutationFn: () => requestOtp(mobile),
        onSuccess: () => {
            setStep("otp");
            setResendCooldown(120);
            startCooldown();
            toast("ارسال شد", {
                description: "کد یک‌بارمصرف برای شما ارسال شد.",
            });
        },
        onError: (err: { status?: number }) => {
            const status = err?.status;
            if (status === 429) {
                toast.error("درخواست بیش از حد", {
                    description: "لطفاً چند دقیقه بعد دوباره تلاش کنید.",
                });
            } else {
                toast.error("خطا", {
                    description: "اتصال به سرور برقرار نشد یا خطای سرور.",
                });
            }
        },
    });

    const verifyOtpMutation = useMutation({
        mutationFn: () => verifyOtp(mobile, otp),
        onSuccess: ({ token, user }) => {
            setToken(token);
            if (user) useAuthStore.getState().setUser(user);
            toast("ورود موفق", {
                description: "در حال انتقال به داشبورد...",
            });
            router.push("/dashboard");
        },
        onError: (err: { status?: number }) => {
            const status = err?.status;
            if (status === 401) {
                toast.error("کد نامعتبر", {
                    description: "کد یک‌بارمصرف نامعتبر یا منقضی است.",
                });
            } else {
                toast.error("خطا", {
                    description: "اتصال به سرور برقرار نشد یا خطای سرور.",
                });
            }
        },
    });

    const startCooldown = useCallback(() => {
        const interval = setInterval(() => {
            setResendCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }, []);

    const handleRequestOtp = (e: FormEvent) => {
        e.preventDefault();
        if (!mobile.trim()) return;
        requestOtpMutation.mutate();
    };

    const handleVerifyOtp = (e: FormEvent) => {
        e.preventDefault();
        if (!otp.trim()) return;
        verifyOtpMutation.mutate();
    };

    const handleResend = () => {
        if (resendCooldown > 0 || requestOtpMutation.isPending) return;
        requestOtpMutation.mutate();
    };

    const maskedMobile =
        mobile.length >= 5 ? `${mobile.slice(0, 3)}***${mobile.slice(-2)}` : mobile;

    const loading = requestOtpMutation.isPending || verifyOtpMutation.isPending;

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 font-sans dark:bg-black">
            <main className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="mb-6 text-right" dir="rtl">
                    <h1 className="mb-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                        ورود / ثبت‌نام
                    </h1>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        با وارد کردن شماره موبایل، یک کد یک‌بارمصرف برای شما ارسال می‌شود.
                    </p>
                </div>

                {step === "mobile" ? (
                    <form onSubmit={handleRequestOtp} className="space-y-4" dir="rtl">
                        <div className="space-y-1 text-right">
                            <label
                                htmlFor="mobile"
                                className="text-xs font-medium text-zinc-700 dark:text-zinc-200"
                            >
                                شماره موبایل
                            </label>
                            <input
                                id="mobile"
                                type="tel"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                placeholder="مثال: 09123456789"
                                className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-0 transition-colors placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500"
                            />
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                شماره شما فقط برای ورود و نوبت‌دهی استفاده می‌شود.
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-10 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                            {loading ? "در حال ارسال کد..." : "ارسال کد پیامکی"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4" dir="rtl">
                        <div className="space-y-1 text-right">
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                کد ارسال شده به شماره{" "}
                                <span className="font-medium text-zinc-800 dark:text-zinc-100">
                                    {maskedMobile}
                                </span>{" "}
                                را وارد کنید.
                            </p>
                            <label
                                htmlFor="otp"
                                className="text-xs font-medium text-zinc-700 dark:text-zinc-200"
                            >
                                کد یک‌بارمصرف
                            </label>
                            <input
                                id="otp"
                                type="text"
                                inputMode="numeric"
                                maxLength={8}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-center text-lg tracking-[0.4em] text-zinc-900 outline-none ring-0 transition-colors placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-10 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                            {loading ? "در حال ورود..." : "تأیید و ورود"}
                        </button>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                            <button
                                type="button"
                                onClick={() => setStep("mobile")}
                                className="underline-offset-4 hover:text-zinc-800 hover:underline dark:hover:text-zinc-200"
                            >
                                اصلاح شماره موبایل
                            </button>
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={resendCooldown > 0 || loading}
                                className="underline-offset-4 hover:text-zinc-800 hover:underline disabled:cursor-not-allowed disabled:opacity-60 dark:hover:text-zinc-200"
                            >
                                {resendCooldown > 0
                                    ? `ارسال مجدد کد تا ${resendCooldown} ثانیه`
                                    : "ارسال مجدد کد"}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}
