// components/explore/ExploreHeader.tsx
"use client";

import { useEffect, useState } from "react";
import { useExploreStore } from "@/lib/store/explore-store";
import { Search, SlidersHorizontal, MapPin, Home } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

const QUICK_FILTERS = [
    { label: "همه", value: "popular" },
    { label: "نزدیک‌ترین", value: "nearest" },
    { label: "بهترین امتیاز", value: "rating" },
    { label: "ارزان‌ترین", value: "price" },
] as const;

export default function ExploreHeader({ onFilterClick }: { onFilterClick: () => void }) {
    const { filters, setFilters, applyFilters } = useExploreStore();
    const [searchInput, setSearchInput] = useState(filters.searchQuery);
    const router = useRouter();
    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters({ searchQuery: searchInput });
            applyFilters();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    return (
        <div className="bg-background/85 backdrop-blur-xl border-b border-border sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 py-3 space-y-3">
                {/* Search + Filter */}
                <div className="flex gap-2">
                    <div>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => router.push('/dashboard')}
                            className="shrink-0 z-40 cursor-pointer"
                        >
                            <Home className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="relative flex-1">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                        <Input
                            type="text"
                            placeholder="جستجوی سالن، خدمات..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="pr-9 bg-muted/50 placeholder:text-sm border-transparent focus-visible:border-input focus-visible:bg-background"
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onFilterClick}
                        className="shrink-0 z-40 cursor-pointer"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                    </Button>
                </div>

                {/* Quick Filters */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {/* Open Now */}
                    <button
                        onClick={() => {
                            setFilters({ isOpenNow: !filters.isOpenNow });
                            applyFilters();
                        }}
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                            filters.isOpenNow
                                ? "bg-foreground text-background"
                                : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        )}
                    >
                        <MapPin className="w-3.5 h-3.5" />
                        باز الان
                    </button>

                    {QUICK_FILTERS.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => {
                                setFilters({ sortBy: f.value });
                                applyFilters();
                            }}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                                filters.sortBy === f.value
                                    ? "bg-foreground text-background"
                                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
