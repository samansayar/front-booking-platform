// features/reviews/components/reviews-header.tsx

"use client";

import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReviewsHeaderProps {
    title?: string;
    /** آیا دکمه «افزودن نظر» نمایش داده شود */
    showAddButton?: boolean;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export function ReviewsHeader({
    title = "مدیریت نظرات",
    showAddButton = true,
    onRefresh,
    isRefreshing = false,
}: ReviewsHeaderProps) {
    // ✅ استفاده مستقیم از selector (بدون { actions })
    const openCreateModal = useReviewsStore((s) => s.openCreateModal);

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {title}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    مشاهده و مدیریت نظرات کاربران
                </p>
            </div>

            <div className="flex items-center gap-2">
                {onRefresh && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        className="gap-2"
                    >
                        <RefreshCw
                            className={cn("h-4 w-4", isRefreshing && "animate-spin")}
                        />
                        بروزرسانی
                    </Button>
                )}

                {/* {showAddButton && (
                    <Button size="sm" onClick={openCreateModal} className="gap-2">
                        <Plus className="h-4 w-4" />
                        افزودن نظر
                    </Button>
                )} */}
            </div>
        </div>
    );
}

// ─── باید import شود ─────────────────────────────────────────
import { cn } from "@/lib/utils"; import { useReviewsStore } from "@/lib/store/reviews-store";
