// features/reviews/components/reviews-empty-state.tsx
"use client";

import { MessageSquare, AlertCircle, FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReviewsStore } from "@/lib/store/reviews-store";

interface ReviewsEmptyStateProps {
    variant?: "empty" | "filtered" | "error";
    title?: string;
    description?: string;
}

export function ReviewsEmptyState({
    variant = "empty",
    title,
    description,
}: ReviewsEmptyStateProps) {
    const resetFilters = useReviewsStore((s) => s.resetFilters);
    const openCreateModal = useReviewsStore((s) => s.openCreateModal);

    const config = {
        empty: {
            icon: <MessageSquare className="h-12 w-12 text-muted-foreground/40" />,
            title: title ?? "هنوز نظری ثبت نشده",
            description: description ?? "اولین نظر را ثبت کنید!",
            action: (
                <Button onClick={openCreateModal} className="mt-4">
                    ثبت اولین نظر
                </Button>
            ),
        },
        filtered: {
            icon: <FilterX className="h-12 w-12 text-muted-foreground/40" />,
            title: title ?? "نتیجه‌ای یافت نشد",
            description: description ?? "فیلترهای انتخابی شما هیچ نظری ندارد.",
            action: (
                <Button variant="outline" onClick={resetFilters} className="mt-4">
                    پاک کردن فیلترها
                </Button>
            ),
        },
        error: {
            icon: <AlertCircle className="h-12 w-12 text-destructive/50" />,
            title: title ?? "خطایی رخ داد",
            description: description ?? "مشکلی پیش آمده، لطفاً دوباره تلاش کنید.",
            action: null,
        },
    };

    const { icon, title: defaultTitle, description: defaultDesc, action } =
        config[variant];

    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            {icon}
            <h3 className="mt-4 text-lg font-semibold">{defaultTitle}</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-xs">
                {defaultDesc}
            </p>
            {action}
        </div>
    );
}
