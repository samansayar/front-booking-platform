// components/explore/SalonList.tsx
"use client";

import { useExploreStore } from "@/lib/store/explore-store";
import { Skeleton } from "@/components/ui/skeleton";
import SalonCard from "./SalonCard";
import EmptyState from "./EmptyState";

function SalonCardSkeleton() {
    return (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
            <Skeleton className="h-36 w-full rounded-none" />
            <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <div className="flex gap-1">
                    <Skeleton className="h-5 w-14 rounded-full" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                </div>
            </div>
        </div>
    );
}

export default function SalonList() {
    const { filteredSalons, isLoading } = useExploreStore();

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                    <SalonCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (filteredSalons.length === 0) return <EmptyState />;

    return (
        <div className="space-y-3">
            <p className="text-muted-foreground text-xs">
                {filteredSalons.length} سالن پیدا شد
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredSalons.map((salon) => (
                    <SalonCard key={salon.id} salon={salon} />
                ))}
            </div>
        </div>
    );
}
