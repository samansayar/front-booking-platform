// features/subscriptions/components/subscription-plan-badge.tsx

import { SubscriptionPlan } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Zap, Star, Crown } from "lucide-react";


const PLAN_CONFIG: Record<
    SubscriptionPlan,
    { label: string; icon: React.ElementType; className: string }
> = {
    basic: {
        label: "پایه",
        icon: Zap,
        className: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400",
    },
    standard: {
        label: "استاندارد",
        icon: Star,
        className: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400",
    },
    premium: {
        label: "پریمیوم",
        icon: Crown,
        className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400",
    },
};

export function SubscriptionPlanBadge({ plan }: { plan: SubscriptionPlan }) {
    const config = PLAN_CONFIG[plan];
    const Icon = config.icon;

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
                config.className,
            )}
        >
            <Icon className="h-3 w-3" />
            {config.label}
        </span>
    );
}
