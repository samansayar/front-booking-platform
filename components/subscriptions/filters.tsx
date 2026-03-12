// features/subscriptions/components/subscriptions-filters.tsx

"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useSubscriptionsStore } from "@/lib/store/subscription";


export function SubscriptionsFilters() {
    const filters = useSubscriptionsStore((s) => s.filters);
    const setFilter = useSubscriptionsStore((s) => s.setFilter);
    const resetFilters = useSubscriptionsStore((s) => s.resetFilters);

    const hasActiveFilters =
        filters.status !== "all" ||
        filters.plan !== "all" ||
        filters.search !== "";

    return (
        <div className="flex flex-wrap items-center gap-3">
            {/* جستجو */}
            <div className="relative min-w-[200px] flex-1">
                <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="جستجو بر اساس نام سالن..."
                    value={filters.search}
                    onChange={(e) => setFilter("search", e.target.value)}
                    className="pr-9"
                />
            </div>

            {/* فیلتر وضعیت */}
            <Select
                value={filters.status}
                onValueChange={(v) =>
                    setFilter("status", v as typeof filters.status)
                }
            >
                <SelectTrigger className="w-[140px]">
                    <SlidersHorizontal className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                    <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                    <SelectItem value="active">فعال</SelectItem>
                    <SelectItem value="inactive">غیرفعال</SelectItem>
                    <SelectItem value="expired">منقضی</SelectItem>
                    <SelectItem value="pending">در انتظار</SelectItem>
                </SelectContent>
            </Select>

            {/* فیلتر پلن */}
            <Select
                value={filters.plan}
                onValueChange={(v) =>
                    setFilter("plan", v as typeof filters.plan)
                }
            >
                <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="پلن" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">همه پلن‌ها</SelectItem>
                    <SelectItem value="basic">پایه</SelectItem>
                    <SelectItem value="standard">استاندارد</SelectItem>
                    <SelectItem value="premium">پریمیوم</SelectItem>
                </SelectContent>
            </Select>

            {/* ریست فیلترها */}
            {hasActiveFilters && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="gap-1.5 text-muted-foreground hover:text-foreground"
                >
                    <X className="h-3.5 w-3.5" />
                    پاک کردن
                </Button>
            )}
        </div>
    );
}
