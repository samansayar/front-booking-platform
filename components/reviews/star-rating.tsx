// features/reviews/components/star-rating.tsx
"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
    value: number;
    max?: number;
    size?: "sm" | "md" | "lg";
    showValue?: boolean;
    className?: string;
}

const sizeMap = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
};

const textSizeMap = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
};

export function StarRating({
    value,
    max = 5,
    size = "md",
    showValue = false,
    className,
}: StarRatingProps) {
    return (
        <div className={cn("flex items-center gap-1", className)}>
            <div className="flex items-center gap-0.5">
                {Array.from({ length: max }).map((_, i) => {
                    const filled = i < Math.floor(value);
                    const partial = !filled && i < value;

                    return (
                        <div key={i} className="relative">
                            <Star
                                className={cn(
                                    sizeMap[size],
                                    "text-muted-foreground/30 fill-muted-foreground/10"
                                )}
                            />
                            {(filled || partial) && (
                                <div
                                    className="absolute inset-0 overflow-hidden"
                                    style={{ width: partial ? `${(value % 1) * 100}%` : "100%" }}
                                >
                                    <Star
                                        className={cn(
                                            sizeMap[size],
                                            "text-amber-400 fill-amber-400"
                                        )}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {showValue && (
                <span
                    className={cn(
                        textSizeMap[size],
                        "font-semibold tabular-nums text-foreground"
                    )}
                >
                    {value.toFixed(1)}
                </span>
            )}
        </div>
    );
}
