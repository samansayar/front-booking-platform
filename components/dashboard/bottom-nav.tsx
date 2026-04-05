// components/layout/BottomNav.tsx
"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { LayoutDashboard, Building2, Calendar, Star, Compass, User, Heart } from "lucide-react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

type NavItem = {
    href: string;
    label: string;
    icon: React.ElementType;
    featured?: boolean;
};

type BottomNavProps = {
    role?: string | undefined;
};

const SPRING = { type: "spring", stiffness: 500, damping: 35, mass: 0.8 } as const;
const SLIDE_SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.9 } as const;

export function BottomNav({ role }: BottomNavProps) {
    const pathname = usePathname();
    const scrollDirection = useScrollDirection();

    const getNavItems = (): NavItem[] => {
        if (role === "SALON_OWNER") {
            return [
                { href: "/dashboard", label: "خلاصه", icon: LayoutDashboard },
                // { href: "/dashboard/saved-salon", label: "ذخیره ها", icon: Heart },
                { href: "/dashboard/salons", label: "سالن ها", icon: Building2 },
                { href: "/explore", label: "اکسپلور", icon: Compass, featured: true },
                { href: "/dashboard/bookings", label: "نوبت‌ها", icon: Calendar },
                { href: "/dashboard/profile", label: "پروفایل", icon: User },
            ];
        }
        return [
            { href: "/dashboard", label: "خلاصه", icon: LayoutDashboard },
            { href: "/dashboard/my-booking", label: "نوبت‌ها", icon: Calendar },
            { href: "/explore", label: "اکسپلور", icon: Compass, featured: true },
            { href: "/dashboard/my-reviews", label: "نظرات", icon: Star },
            { href: "/dashboard/profile", label: "پروفایل", icon: User },
        ];
    };

    const navItems = getNavItems();

    return (
        <motion.nav
            initial={false}
            animate={{ y: scrollDirection === "down" ? "100%" : "0%" }}
            transition={SLIDE_SPRING}
            className={cn("fixed inset-x-0 bottom-0 z-40 md:hidden")}
        >
            {/* shadcn bg/border variables — no hardcoded colors */}
            < div className="absolute inset-0 bg-background/85 backdrop-blur-2xl border-t border-border" />

            <div className="relative mx-auto flex max-w-2xl items-end justify-around px-1 pt-1 pb-2">
                {navItems.map(({ href, label, icon: Icon, featured }) => {
                    const isActive =
                        pathname === href ||
                        (href !== "/dashboard" && pathname.startsWith(href));

                    if (featured) {
                        return (
                            <div key={href} className="flex flex-col items-center -mt-20 -translate-y-2">
                                <Link href={href} className="flex flex-col items-center gap-1.5">
                                    <motion.span
                                        whileTap={{ scale: 0.88 }}
                                        transition={SPRING}
                                        className="flex size-13 items-center justify-center rounded-2xl bg-foreground shadow-lg"
                                    >
                                        <motion.span
                                            animate={isActive
                                                ? { rotate: [0, -20, 20, 0] }
                                                : { rotate: 0 }
                                            }
                                            transition={{ duration: .4, ease: "easeInOut" }}
                                        >
                                            <Icon className="h-6 w-6 text-background" />
                                        </motion.span>
                                    </motion.span>
                                    <span className={cn(
                                        "text-xs leading-none font-medium",
                                        isActive ? "text-foreground" : "text-muted-foreground"
                                    )}>
                                        {label}
                                    </span>
                                </Link>
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={href}
                            href={href}
                            className="flex flex-col items-center gap-1.5 py-0.5 min-w-[48px]"
                        >
                            <motion.span
                                whileTap={{ scale: 0.82 }}
                                transition={SPRING}
                                className="relative flex h-9 w-9 items-center justify-center"
                            >
                                <AnimatePresence>
                                    {isActive && (
                                        <motion.span
                                            layoutId="tab-bg"
                                            className="absolute inset-0 rounded-xl bg-accent"
                                            initial={{ opacity: 0, scale: 0.6 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.6 }}
                                            transition={SPRING}
                                        />
                                    )}
                                </AnimatePresence>

                                <motion.span
                                    animate={isActive
                                        ? { y: [0, -3, 0], scale: [1, 1.18, 1] }
                                        : { y: 0, scale: 1 }
                                    }
                                    transition={{ duration: 0.28, ease: "easeOut" }}
                                    className="relative z-10"
                                >
                                    <Icon className={cn(
                                        "size-6",
                                        isActive ? "text-foreground" : "text-muted-foreground"
                                    )} />
                                </motion.span>
                            </motion.span>

                            <motion.span
                                animate={{ opacity: isActive ? 1 : 1 }}
                                className={cn(
                                    "text-xs leading-none",
                                    isActive
                                        ? "text-foreground font-semibold"
                                        : "text-muted-foreground font-normal"
                                )}
                            >
                                {label}
                            </motion.span>
                        </Link>
                    );
                })}
            </div>
        </motion.nav >
    );
}
