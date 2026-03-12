// features/reviews/components/reviews-filter-bar.tsx
"use client";

import { Search, SlidersHorizontal, X, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { StarRatingInput } from "./star-rating-input";
import { useReviewsStore } from "@/lib/store/reviews-store";
import type { ReviewsFilters } from "@/lib/types";
import { useCallback, useDeferredValue } from "react";

// ─── Status Options ───────────────────────────────────────────────────────────

const statusOptions: Array<{ value: ReviewsFilters["status"]; label: string }> =
    [
        { value: "all", label: "همه وضعیت‌ها" },
        { value: "pending", label: "در انتظار بررسی" },
        { value: "approved", label: "تأیید شده" },
        { value: "rejected", label: "رد شده" },
    ];

const sortOptions: Array<{ value: ReviewsFilters["sortBy"]; label: string }> = [
    { value: "newest", label: "جدیدترین" },
    { value: "oldest", label: "قدیمی‌ترین" },
    { value: "highest_rating", label: "بیشترین امتیاز" },
    { value: "lowest_rating", label: "کمترین امتیاز" },
];

// ─── Active Filter Count ──────────────────────────────────────────────────────

function countActiveFilters(filters: ReviewsFilters): number {
    let count = 0;
    if (filters.status !== "all") count++;
    if (filters.rating !== null) count++;
    if (filters.sortBy !== "newest") count++;
    return count;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ReviewsFilterBar() {
    const filters = useReviewsStore((s) => s.filters);
    const setFilter = useReviewsStore((s) => s.setFilter);
    const resetFilters = useReviewsStore((s) => s.resetFilters);

    const activeFilterCount = countActiveFilters(filters);

    const handleSearchChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setFilter("search", e.target.value);
        },
        [setFilter]
    );

    const handleClearSearch = useCallback(() => {
        setFilter("search", "");
    }, [setFilter]);

    return (
        <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                    placeholder="جستجو در نظرات..."
                    value={filters.search}
                    onChange={handleSearchChange}
                    className="pr-9 pl-9"
                    dir="rtl"
                />
                {filters.search && (
                    <button
                        onClick={handleClearSearch}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            {/* Status Filter */}
            <Select
                value={filters.status}
                onValueChange={(v) => setFilter("status", v as ReviewsFilters["status"])}
            >
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Sort */}
            <Select
                value={filters.sortBy}
                onValueChange={(v) => setFilter("sortBy", v as ReviewsFilters["sortBy"])}
            >
                <SelectTrigger className="w-full sm:w-[160px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {sortOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Advanced Filters Popover */}
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="gap-2 relative shrink-0">
                        <SlidersHorizontal className="h-4 w-4" />
                        <span className="hidden sm:inline">فیلتر پیشرفته</span>
                        {activeFilterCount > 0 && (
                            <Badge
                                variant="destructive"
                                className="absolute -top-1.5 -right-1.5 h-4 w-4 p-0 text-[10px] flex items-center justify-center rounded-full"
                            >
                                {activeFilterCount}
                            </Badge>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72" align="end" dir="rtl">
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium mb-2">فیلتر بر اساس امتیاز</p>
                            <div className="space-y-2">
                                {[null, 5, 4, 3, 2, 1].map((rating) => (
                                    <button
                                        key={rating ?? "all"}
                                        onClick={() => setFilter("rating", rating)}
                                        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${filters.rating === rating
                                            ? "bg-primary/10 text-primary"
                                            : "hover:bg-muted"
                                            }`}
                                    >
                                        {rating === null ? (
                                            <span>همه امتیازها</span>
                                        ) : (
                                            <>
                                                <span className="text-amber-400">{"★".repeat(rating)}</span>
                                                <span className="text-muted-foreground">
                                                    {"☆".repeat(5 - rating)}
                                                </span>
                                                <span>{rating} ستاره</span>
                                            </>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {activeFilterCount > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={resetFilters}
                                className="w-full gap-2 text-muted-foreground"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                پاک کردن فیلترها
                            </Button>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
