"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
    SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
    SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    LayoutDashboard, Building2, Calendar, Clock,
    Star, CreditCard, User, LogOut,
    Heart,
} from "lucide-react";

type AppSidebarProps = {
    user?: { name?: string | null; mobile?: string | null } | null;
    role?: string | undefined;
    onLogout: () => void;
};

export function AppSidebar({ user, role, onLogout }: AppSidebarProps) {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();

    const getNavItems = () => {
        const commonTop = [
            { href: "/dashboard", label: "خلاصه", icon: LayoutDashboard },
        ];
        const commonBottom = [
            { href: "/dashboard/profile", label: "پروفایل من", icon: User },
        ];
        const ownerItems = [
            { href: "/dashboard/salons", label: "سالن‌های من", icon: Building2 },
            { href: "/dashboard/bookings", label: "نوبت‌ها", icon: Calendar },
            { href: "/dashboard/working-hours", label: "تنظیم زمان کار و استراحت", icon: Clock },
            { href: "/dashboard/reviews", label: "نظرات", icon: Star },
            { href: "/dashboard/saved-salon", label: "ذخیره شده ها", icon: Heart },
            { href: "/dashboard/subscriptions", label: "اشتراک", icon: CreditCard },
        ];
        const customerItems = [
            { href: "/dashboard/my-booking", label: "نوبت‌های من", icon: Calendar },
            { href: "/dashboard/my-reviews", label: "نظرات من", icon: Star },
            { href: "/dashboard/saved-salon", label: "ذخیره شده ها", icon: Heart },
        ];

        if (role === "SALON_OWNER") return [...commonTop, ...ownerItems, ...commonBottom];
        if (role === "CUSTOMER") return [...commonTop, ...customerItems, ...commonBottom];
        return [...commonTop, ...commonBottom];
    };

    const navItems = getNavItems();

    return (
        <Sidebar className="w-64" dir="rtl" side="right" collapsible="offcanvas">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-3"
                                onClick={() => setOpenMobile(false)}
                            >
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src="" alt="" />
                                    <AvatarFallback className="rounded-lg text-xs">
                                        {user?.name?.slice(0, 2) ?? user?.mobile?.slice(-2) ?? "؟"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-1 flex-col gap-0.5 overflow-hidden text-right">
                                    <span className="truncate text-sm font-medium">
                                        {user?.name ?? "کاربر"}
                                    </span>
                                    <span className="truncate text-xs text-sidebar-foreground/70">
                                        {user?.mobile ?? ""}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>

                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>منو</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map(({ href, label, icon: Icon }) => {
                                const isActive =
                                    pathname === href ||
                                    (href !== "/dashboard" && pathname.startsWith(href));
                                return (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton asChild isActive={isActive} tooltip={label}>
                                            <Link
                                                href={href}
                                                onClick={() => setOpenMobile(false)}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" />
                                                <span>{label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                            onClick={() => { setOpenMobile(false); onLogout(); }}
                            tooltip="خروج"
                        >
                            <LogOut className="h-4 w-4 shrink-0" />
                            <span>خروج</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
