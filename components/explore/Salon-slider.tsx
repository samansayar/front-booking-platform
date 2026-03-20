// components/explore/SalonSlider.tsx
"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Star, MapPin, Scissors } from "lucide-react";
import { Salon } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useMapStore } from "@/lib/store/map-store";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface SalonSliderProps {
    salons: Salon[];
}

export default function SalonSlider({ salons }: SalonSliderProps) {
    const router = useRouter();
    const { selectedSalon, setSelectedSalon } = useMapStore();

    if (salons.length === 0) return null;

    return (
        <div
            className="absolute bg-background/20 backdrop-blur-md bottom-0 left-0 right-0 z-10 p-2"
        >
            <p className="text-xs text-muted-foreground px-6 mb-2 font-medium" dir="rtl">
                {salons.length} سالن در این محدوده
            </p>
            <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-2 pb-2">
                    {salons.map((salon) => {
                        const isSelected = selectedSalon?.id === salon.id;
                        return (
                            <div
                                key={salon.id}
                                onClick={() => setSelectedSalon(isSelected ? null : salon)}
                                className={cn(
                                    "inline-flex items-center gap-3 w-64 shrink-0 rounded-2xl border bg-background/95 backdrop-blur-sm p-2.5 cursor-pointer transition-all duration-200 shadow-md",
                                    isSelected
                                        ? "border-primary shadow-primary/20 shadow-lg"
                                        : "border-border hover:border-primary/40"
                                )}
                            >
                                {/* تصویر */}
                                <div className="h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-muted flex items-center justify-center">
                                    {salon.profileImageUrl ? (
                                        <img
                                            src={salon.profileImageUrl}
                                            alt={salon.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <Scissors className="h-5 w-5 text-muted-foreground" />
                                    )}
                                </div>

                                {/* اطلاعات */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold truncate">{salon.name}</p>

                                    {salon.address && (
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" />
                                            <p className="text-xs text-muted-foreground truncate">
                                                {salon.address}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between mt-1.5">
                                        {salon.reviewCount != null && (
                                            <div className="flex items-center gap-1">
                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                <span className="text-xs font-medium">
                                                    {salon.averageRating}
                                                </span>
                                            </div>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            className="h-6 text-xs px-2 rounded-lg mr-auto"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/${salon.username || salon.id}`);
                                            }}
                                        >
                                            مشاهده
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
        </div>
    );
}
