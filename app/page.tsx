"use client"
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">

            <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 py-16 px-6">
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900">
                            SB
                        </span>
                        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                            Subscription Barber
                        </span>
                    </div>
                    <nav className="flex items-center gap-4 text-sm">
                        <a
                            href="#features"
                            className="text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-50"
                        >
                            امکانات
                        </a>
                        <a
                            href="/auth"
                            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                            ورود / ثبت‌نام
                        </a>
                    </nav>
                </header>
                <InstallPrompt />
                <section className="grid gap-12 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
                    <div className="space-y-6 text-right" dir="rtl">
                        <p className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            پلتفرم رزرو آنلاین مخصوص آرایشگاه‌ها
                        </p>
                        <h1 className="text-2xl font-semibold leading-relaxed tracking-tight text-zinc-900 dark:text-zinc-50 md:text-4xl">
                            نوبت‌دهی هوشمند برای آرایشگاه شما؛
                            <br />
                            بدون تداخل، بدون دفترچه کاغذی
                        </h1>
                        <p className="max-w-xl text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                            با Subscription Barber نوبت‌های خود را آنلاین مدیریت کنید، ظرفیت را
                            پر کنید و مشتریان را با تجربه رزرو ساده و سریع خوشحال نگه دارید.
                            داشبورد مخصوص صاحب سالن، تقویم، ساعات کاری و لغو / تغییر نوبت در
                            یک جا.
                        </p>
                        <div className="flex flex-wrap items-center justify-end gap-3">
                            <a
                                href="/auth"
                                className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-zinc-50 shadow-sm transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                            >
                                شروع استفاده رایگان
                            </a>
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
                            >
                                دیدن پنل مدیر
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                            <div className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                بدون تداخل نوبت‌ها
                            </div>
                            <div className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                راه‌اندازی در چند دقیقه
                            </div>
                        </div>
                    </div>

                    <div
                        className="relative rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                        dir="rtl"
                    >
                        <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
                            <span>پیش‌نمایش داشبورد سالن</span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                • آنلاین
                            </span>
                        </div>
                        <div className="space-y-3 rounded-2xl bg-zinc-50 p-4 text-xs dark:bg-zinc-900">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="text-[11px] text-zinc-500">امروز</p>
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                                        ۳ نوبت تأیید شده
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                                        %۹۵ ظرفیت
                                    </span>
                                    <span className="rounded-full bg-zinc-200 px-3 py-1 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                                        مشاهده تقویم
                                    </span>
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 dark:bg-zinc-950">
                                    <div className="space-y-0.5">
                                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">
                                            اصلاح مو
                                        </p>
                                        <p className="text-[11px] text-zinc-500">۱۴:۰۰ - علی محمدی</p>
                                    </div>
                                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                                        تأیید شده
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 opacity-70 dark:bg-zinc-950">
                                    <div className="space-y-0.5">
                                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">
                                            ریش و خط
                                        </p>
                                        <p className="text-[11px] text-zinc-500">
                                            ۱۵:۰۰ - در انتظار تأیید
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                                        در انتظار
                                    </span>
                                </div>
                            </div>
                            <p className="text-[11px] text-zinc-500">
                                با اتصال سالن به پلتفرم، همه نوبت‌ها اینجا نمایش داده می‌شوند.
                            </p>
                        </div>
                    </div>
                </section>

                <section id="features" className="grid gap-6 md:grid-cols-3" dir="rtl">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-right text-sm dark:border-zinc-800 dark:bg-zinc-950">
                        <h2 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                            تقویم هوشمند
                        </h2>
                        <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                            ساعات کاری و زمان‌های استراحت را تنظیم کنید تا سیستم به‌صورت خودکار
                            نوبت‌های آزاد را محاسبه کند و تداخل را بگیرد.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-right text-sm dark:border-zinc-800 dark:bg-zinc-950">
                        <h2 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                            ورود با رمز یک‌بارمصرف
                        </h2>
                        <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                            بدون پسورد؛ فقط با شماره موبایل و کد پیامکی وارد شوید. امن، سریع و
                            بدون دردسر برای مدیر و مشتری.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-right text-sm dark:border-zinc-800 dark:bg-zinc-950">
                        <h2 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                            داشبورد صاحب سالن
                        </h2>
                        <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                            وضعیت نوبت‌ها، لغو و جابجایی، و اشتراک‌ها را از یک پنل ساده کنترل
                            کنید.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}


function InstallPrompt() {
  const [prompt, setPrompt] = useState<any>(null)

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setPrompt(e)
    }

    window.addEventListener("beforeinstallprompt", handler)

    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const install = async () => {
    if (!prompt) return

    prompt.prompt()
    await prompt.userChoice
  }

  if (!prompt) return null

  return <Button onClick={install}>Install App</Button>
}
