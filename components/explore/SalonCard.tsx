// components/explore/SalonCard.tsx
"use client";

import { Heart, Star, MapPin } from "lucide-react";
import { Salon } from "@/lib/types";
import { useExploreStore } from "@/lib/store/explore-store";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useCheckSavedSalonQuery, useToggleSavedSalonMutation } from '@/lib/queries/saved-salons';
import { useState } from "react";


export default function SalonCard({ salon }: { salon: Salon }) {
    const { savedSalons } = useExploreStore();
    const router = useRouter();
    const { data } = useCheckSavedSalonQuery(salon.id)
    const [isSaved, setIsSaved] = useState(data?.saved || savedSalons);
    const toggleMutation = useToggleSavedSalonMutation()
    const handleToggle = () => {
        toggleMutation.mutate({
            salonId: salon.id,
            isSaved: data?.saved,
        })
        setIsSaved(data?.saved);
    }

    return (
        <div
            onClick={() => router.push(`/${salon.username || salon.id}`)}
            className="bg-card text-card-foreground rounded-xl border border-border overflow-hidden hover:shadow-md cursor-pointer active:scale-[0.98] transition-transform"
        >
            {/* Image */}
            <div className="relative h-36 overflow-hidden bg-muted">
                <img
                    src={salon.bannerImageUrl || salon.profileImageUrl || ""}
                    alt={salon.name}
                    className="w-full h-full object-cover"
                />

                {/* Save */}
                <button
                    onClick={(e) => { e.stopPropagation(); handleToggle(); }}
                    className="absolute top-2 left-2 p-1.5 bg-background/75 backdrop-blur-sm rounded-full"
                >
                    <Heart className={cn(
                        "w-3.5 h-3.5",
                        isSaved ? "fill-destructive text-destructive" : "text-muted-foreground"
                    )} />
                </button>

                {/* Open badge */}
                <div className={cn(
                    "absolute bottom-2 right-2 text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                    salon.isActive
                        ? "bg-background/80 text-foreground"
                        : "bg-background/60 text-muted-foreground"
                )}>
                    {salon.isActive ? "● باز" : "○ بسته"}
                </div>
            </div>

            {/* Info */}
            <div className="p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                    <h3 className="font-semibold text-xs text-foreground truncate">
                        {salon.name}
                    </h3>
                    <div className="flex items-center justify-center gap-x-0.5 -translate-y-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-foreground text-foreground" />
                        <span className="text-xs mt-1 font-medium text-foreground">
                            {Number(salon.averageRating).toFixed(1)}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="text-xs truncate">{salon.address}</span>
                    {salon.distance && (
                        <span className="text-xs font-medium text-foreground shrink-0 mr-auto">
                            {/* {salon.distance} km */}
                        </span>
                    )}
                </div>

                {/* Top services — max 2 */}
                <div className="flex gap-1 flex-wrap">
                    {salon.services.slice(0, 2).map((s) => (
                        <Badge key={s.id} variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">
                            {s.name}
                        </Badge>
                    ))}
                    {salon.services.length > 2 && (
                        <span className="text-[10px] text-muted-foreground self-center">
                            +{salon.services.length - 2}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
