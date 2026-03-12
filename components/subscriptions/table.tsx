// features/subscriptions/components/subscriptions-table.tsx

"use client";

import { format } from "date-fns";
import { faIR } from "date-fns/locale";
import { MoreHorizontal, Pencil, Trash2, RefreshCw, Eye } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useSubscriptionsStore } from "@/lib/store/subscription";
import { Subscription } from "@/lib/types";
import { SubscriptionPlanBadge } from "./plan-badge";
import { SubscriptionStatusBadge } from "./status-badge";


interface SubscriptionsTableProps {
    subscriptions: Subscription[];
    isLoading: boolean;
}

export function SubscriptionsTable({
    subscriptions,
    isLoading,
}: SubscriptionsTableProps) {
    const openEditModal = useSubscriptionsStore((s) => s.openEditModal);
    const openDeleteDialog = useSubscriptionsStore((s) => s.openDeleteDialog);

    if (isLoading) return <TableSkeleton />;

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="w-[200px]">سالن</TableHead>
                        <TableHead>پلن</TableHead>
                        <TableHead>وضعیت</TableHead>
                        <TableHead>تاریخ شروع</TableHead>
                        <TableHead>تاریخ پایان</TableHead>
                        <TableHead>باقی‌مانده</TableHead>
                        <TableHead className="w-[60px]" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {subscriptions.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className="py-16 text-center text-sm text-muted-foreground"
                            >
                                هیچ اشتراکی یافت نشد
                            </TableCell>
                        </TableRow>
                    ) : (
                        subscriptions.map((sub) => (
                            <TableRow
                                key={sub.id}
                                className="group transition-colors hover:bg-muted/30"
                            >
                                {/* سالن */}
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {sub.salon?.logo ? (
                                            <img
                                                src={sub.salon.logo}
                                                alt={sub.salon.name}
                                                className="h-7 w-7 rounded-md object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                                                {sub.salon?.name?.charAt(0) ?? "؟"}
                                            </div>
                                        )}
                                        <span className="text-sm font-medium">
                                            {sub.salon?.name ?? sub.salonId}
                                        </span>
                                    </div>
                                </TableCell>

                                {/* پلن */}
                                <TableCell>
                                    <SubscriptionPlanBadge plan={sub.plan} />
                                </TableCell>

                                {/* وضعیت */}
                                <TableCell>
                                    <SubscriptionStatusBadge status={sub.status} />
                                </TableCell>

                                {/* تاریخ شروع */}
                                <TableCell className="text-sm text-muted-foreground">
                                    {format(sub.startDate, "dd MMM yyyy", { locale: faIR })}
                                </TableCell>

                                {/* تاریخ پایان */}
                                <TableCell className="text-sm text-muted-foreground">
                                    {format(sub.endDate, "dd MMM yyyy", { locale: faIR })}
                                </TableCell>

                                {/* روزهای باقی‌مانده */}
                                <TableCell>
                                    <DaysRemainingBadge
                                        days={sub.daysRemaining}
                                        isExpired={sub.isExpired}
                                    />
                                </TableCell>

                                {/* اکشن‌ها */}
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={cn(
                                                    "h-7 w-7 opacity-0 transition-opacity",
                                                    "group-hover:opacity-100 focus:opacity-100",
                                                )}
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-40">
                                            <DropdownMenuItem
                                                className="gap-2 text-sm"
                                                onClick={() => openEditModal(sub)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                ویرایش
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="gap-2 text-sm">
                                                <RefreshCw className="h-3.5 w-3.5" />
                                                تمدید
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                className="gap-2 text-sm text-destructive focus:text-destructive"
                                                onClick={() => openDeleteDialog(sub)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                حذف
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

// ─── Days Remaining Badge ─────────────────────────────────────
function DaysRemainingBadge({
    days,
    isExpired,
}: {
    days: number;
    isExpired: boolean;
}) {
    if (isExpired) {
        return (
            <span className="text-xs font-medium text-destructive">منقضی شده</span>
        );
    }

    const isWarning = days <= 7;
    const isCritical = days <= 3;

    return (
        <span
            className={cn(
                "text-xs font-medium",
                isCritical
                    ? "text-destructive"
                    : isWarning
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground",
            )}
        >
            {days} روز
        </span>
    );
}

// ─── Table Skeleton ───────────────────────────────────────────
function TableSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                        {["سالن", "پلن", "وضعیت", "شروع", "پایان", "باقی‌مانده", ""].map(
                            (h) => (
                                <TableHead key={h}>{h}</TableHead>
                            ),
                        )}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                            {Array.from({ length: 7 }).map((_, j) => (
                                <TableCell key={j}>
                                    <Skeleton className="h-5 w-full max-w-[120px]" />
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
