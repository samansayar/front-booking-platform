// features/reviews/components/reviews-list.tsx

"use client";

import { MessageSquareOff } from "lucide-react";
import { ReviewCard } from "./review-card";
import { Review } from "@/lib/types";
import { ReviewsSkeleton } from "./reviews-skeleton";

interface ReviewsListProps {
    reviews: Review[];
    isLoading: boolean;
    currentUserId?: string;
    isAdmin?: boolean;
}

export function ReviewsList({
    reviews,
    isLoading,
    currentUserId,
    isAdmin,
}: ReviewsListProps) {

    if (isLoading) {
        return <ReviewsSkeleton />;
    }

    if (reviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 py-16 text-center">
                <div className="mb-3 rounded-full bg-muted p-4">
                    <MessageSquareOff className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-base font-medium text-foreground">
                    نظری یافت نشد
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    هنوز هیچ نظری برای این سالن ثبت نشده است.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {reviews.map((review) => (
                <ReviewCard
                    key={review.id}
                    review={review}
                    currentUserId={currentUserId}
                    isAdmin={isAdmin}
                />
            ))}
        </div>
    );
}
