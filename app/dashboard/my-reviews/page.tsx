"use client";

import { useMyReviewsQuery } from "@/lib/queries/salons";
import { ReviewsHeader } from "@/components/reviews/reviews-header";
import { ReviewsList } from "@/components/reviews/reviews-list";
import { useAuthStore } from "@/lib/store/auth-store";
import { use } from "react";

interface Props {
    params: Promise<{ salonId: string }>;
}

export default function CustomerReviewsPage({ }: Props) {
    const currentUserId = useAuthStore((s) => s.user?.id);

    const { data, isLoading, refetch, isRefetching } = useMyReviewsQuery();
    const reviews = data ?? [];

    return (
        <div className="mx-auto w-full space-y-6 p-6">
            <ReviewsHeader
                title="نظراتی که ارسال کردم."
                showAddButton={true}
                onRefresh={() => refetch()}
                isRefreshing={isRefetching}
            />

            {reviews.length > 0 && (
                <p className="text-sm text-muted-foreground">
                    مجموع{" "}
                    <span className="font-semibold text-foreground">{reviews.length}</span>{" "}
                    نظر
                </p>
            )}

            <ReviewsList
                reviews={reviews}
                isLoading={isLoading}
                currentUserId={currentUserId}
                isAdmin={false}
            />
        </div>
    );
}
