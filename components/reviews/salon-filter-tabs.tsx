// features/reviews/components/salon-filter-tabs.tsx

"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Building2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useReviewsStore } from "@/lib/store/reviews-store";

// ─── نوع سالن (از useMySalonsQuery) ───────────────────────────
interface Salon {
    id: string;
    name: string;
}

interface SalonFilterTabsProps {
    salons: Salon[];
    isLoading?: boolean;
}

// ─── تعداد تب‌های قابل نمایش قبل از dropdown ─────────────────
const MAX_VISIBLE_TABS = 4;

export function SalonFilterTabs({ salons, isLoading }: SalonFilterTabsProps) {
    const selectedSalonId = useReviewsStore((s) => s.filters.selectedSalonId);
    const setSelectedSalonId = useReviewsStore((s) => s.setSelectedSalonId);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const visibleSalons = useMemo(
        () => salons.slice(0, MAX_VISIBLE_TABS),
        [salons],
    );

    const hiddenSalons = useMemo(
        () => salons.slice(MAX_VISIBLE_TABS),
        [salons],
    );

    const selectedHiddenSalon = useMemo(
        () => hiddenSalons.find((s) => s.id === selectedSalonId),
        [hiddenSalons, selectedSalonId],
    );

    if (isLoading) {
        return (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
                ))}
            </div>
        );
    }

    return (
        <div
            className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
            role="tablist"
            aria-label="فیلتر بر اساس سالن"
        >
            {/* تب «همه سالن‌ها» */}
            <TabButton
                label="همه سالن‌ها"
                isActive={selectedSalonId === null}
                onClick={() => setSelectedSalonId(null)}
                icon={<Building2 className="h-3.5 w-3.5" />}
            />

            {/* تب‌های سالن‌های قابل نمایش */}
            {visibleSalons.map((salon) => (
                <TabButton
                    key={salon.id}
                    label={salon.name}
                    isActive={selectedSalonId === salon.id}
                    onClick={() => setSelectedSalonId(salon.id)}
                />
            ))}

            {/* Dropdown برای سالن‌های اضافه */}
            {hiddenSalons.length > 0 && (
                <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                                "h-9 shrink-0 gap-1.5 rounded-full border px-4 text-sm font-medium transition-all",
                                selectedHiddenSalon
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {selectedHiddenSalon ? selectedHiddenSalon.name : "بیشتر"}
                            <ChevronDown
                                className={cn(
                                    "h-3.5 w-3.5 transition-transform",
                                    dropdownOpen && "rotate-180",
                                )}
                            />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                        {hiddenSalons.map((salon) => (
                            <DropdownMenuItem
                                key={salon.id}
                                className={cn(
                                    "cursor-pointer",
                                    selectedSalonId === salon.id && "bg-accent font-medium",
                                )}
                                onClick={() => {
                                    setSelectedSalonId(salon.id);
                                    setDropdownOpen(false);
                                }}
                            >
                                {salon.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
}

// ─── Sub-component: Tab Button ────────────────────────────────
interface TabButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
}

function TabButton({ label, isActive, onClick, icon }: TabButtonProps) {
    return (
        <button
            role="tab"
            aria-selected={isActive}
            onClick={onClick}
            className={cn(
                "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium",
                "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-ring focus-visible:ring-offset-1",
                isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
        >
            {icon}
            {label}
        </button>
    );
}
