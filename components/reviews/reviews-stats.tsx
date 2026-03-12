// features/reviews/components/reviews-stats.tsx
"use client";

import { Star, Clock, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReviewsStats } from "@/lib/types";

interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    colorClass: string;
    bgClass: string;
    trend?: string;
}

function StatCard({
    label,
    value,
    icon,
    colorClass,
    bgClass,
    trend,
}: StatCardProps) {
    return (
        <Card className="relative overflow-hidden">
            <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className={cn("text-2xl font-bold tabular-nums", colorClass)}>
                            {value}
                        </p>
                        {trend && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" />
                                {trend}
                            </p>
                        )}
                    </div>
                    <div className={cn("p-2.5 rounded-xl shrink-0", bgClass)}>
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function StatCardSkeleton() {
    return (
        <Card>
            <CardContent className="p-4">
                <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-7 w-14" />
                    </div>
                    <Skeleton className="h-10 w-10 rounded-xl" />
                </div>
            </CardContent>
        </Card>
    );
}

interface ReviewsStatsProps {
    stats?: ReviewsStats;
    isLoading?: boolean;
}

export function ReviewsStatsCards({ stats, isLoading }: ReviewsStatsProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <StatCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (!stats) return null;

    const items: StatCardProps[] = [
        {
            label: "کل نظرات",
            value: stats.total.toLocaleString("fa-IR"),
            icon: <MessageSquarePlusIcon />,
            colorClass: "text-foreground",
            bgClass: "bg-muted",
        },
        {
            label: "در انتظار بررسی",
            value: stats.pending.toLocaleString("fa-IR"),
            icon: <Clock className="h-5 w-5 text-amber-600" />,
            colorClass: "text-amber-600",
            bgClass: "bg-amber-50 dark:bg-amber-950/30",
        },
        {
            label: "تأیید شده",
            value: stats.approved.toLocaleString("fa-IR"),
            icon: <CheckCircle className="h-5 w-5 text-emerald-600" />,
            colorClass: "text-emerald-600",
            bgClass: "bg-emerald-50 dark:bg-emerald-950/30",
        },
        {
            label: "رد شده",
            value: stats.rejected.toLocaleString("fa-IR"),
            icon: <XCircle className="h-5 w-5 text-red-600" />,
            colorClass: "text-red-600",
            bgClass: "bg-red-50 dark:bg-red-950/30",
        },
        {
            label: "میانگین امتیاز",
            value: stats.averageRating.toFixed(1),
            icon: <Star className="h-5 w-5 text-amber-500" />,
            colorClass: "text-amber-500",
            bgClass: "bg-amber-50 dark:bg-amber-950/30",
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {items.map((item) => (
                <StatCard key={item.label} {...item} />
            ))}
        </div>
    );
}

// Simple inline icon component
function MessageSquarePlusIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
        </svg>
    );
}
