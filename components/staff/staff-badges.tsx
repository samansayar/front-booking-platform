// app/dashboard/salons/staff/components/staff-badges.tsx
import { cn } from "@/lib/utils";

type Role = "MANAGER" | "STAFF";
type Status = "ACCEPTED" | "REJECTED";

interface RoleBadgeProps {
    role: Role;
}

interface StatusBadgeProps {
    status: Status;
}

export function RoleBadge({ role }: RoleBadgeProps) {
    return (
        <span
            className={cn(
                "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium",
                role === "MANAGER"
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                    : "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400"
            )}
        >
            {role === "MANAGER" ? "مدیر" : "پرسنل"}
        </span>
    );
}

export function StatusBadge({ status }: StatusBadgeProps) {
    const isActive = status === "ACCEPTED";
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium",
                isActive
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                    : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
            )}
        >
            <span
                className={cn(
                    "h-1 w-1 rounded-full",
                    isActive ? "bg-emerald-500" : "bg-zinc-400"
                )}
            />
            {isActive ? "فعال" : "غیرفعال"}
        </span>
    );
}
