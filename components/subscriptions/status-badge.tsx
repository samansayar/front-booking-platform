// features/subscriptions/components/subscription-status-badge.tsx

import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import type { SubscriptionStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
    SubscriptionStatus,
    { label: string; icon: React.ElementType; className: string }
> = {
    active: {
        label: "فعال",
        icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400",
    },
    inactive: {
        label: "غیرفعال",
        icon: XCircle,
        className: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400",
    },
    expired: {
        label: "منقضی",
        icon: AlertCircle,
        className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400",
    },
    pending: {
        label: "در انتظار",
        icon: Clock,
        className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400",
    },
};

interface SubscriptionStatusBadgeProps {
    status: SubscriptionStatus;
    size?: "sm" | "md";
}

export function SubscriptionStatusBadge({
    status,
    size = "md",
}: SubscriptionStatusBadgeProps) {
    const config = STATUS_CONFIG[status];
    const Icon = config.icon;

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full border font-medium",
                size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs",
                config.className,
            )}
        >
            <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} />
            {config.label}
        </span>
    );
}
