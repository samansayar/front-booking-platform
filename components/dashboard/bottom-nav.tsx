"use client";


import { cn } from "@/lib/utils";
import Link from "next/link";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { LayoutDashboard, Building2, Calendar, User } from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
    { href: "/dashboard", label: "خلاصه", icon: LayoutDashboard },
    { href: "/dashboard/salons", label: "سالن‌ها", icon: Building2 },
    { href: "/dashboard/bookings", label: "نوبت‌ها", icon: Calendar },
    { href: "/dashboard/profile", label: "پروفایل", icon: User },
] as const;

export function BottomNav() {
    const pathname = usePathname();
    const scrollDirection = useScrollDirection();

    return (
        <nav
            className={cn(
                "fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-background/80 backdrop-blur md:hidden dark:border-zinc-800",
                "transition-transform duration-300 ease-in-out",
                scrollDirection === "down" ? "translate-y-full" : "translate-y-0"
            )}
        >
            <div className="mx-auto flex max-w-2xl items-center justify-around px-4 py-2.5">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const isActive =
                        pathname === href ||
                        (href !== "/dashboard" && pathname.startsWith(href));

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex flex-col items-center gap-1 text-xs",
                                isActive ? "text-primary" : "text-zinc-500 dark:text-zinc-400"
                            )}
                        >
                            <span
                                className={cn(
                                    "flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-zinc-500 dark:text-zinc-400"
                                )}
                            >
                                <Icon className="h-5 w-5" />
                            </span>
                            <span className="leading-none">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
