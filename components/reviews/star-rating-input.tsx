// features/reviews/components/star-rating-input.tsx
"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingInputProps {
    value: number;
    onChange: (value: number) => void;
    max?: number;
    disabled?: boolean;
    className?: string;
}

export function StarRatingInput({
    value,
    onChange,
    max = 5,
    disabled = false,
    className,
}: StarRatingInputProps) {
    const [hovered, setHovered] = useState<number | null>(null);

    const displayValue = hovered ?? value;

    return (
        <div
            className={cn(
                "flex items-center gap-1",
                disabled && "pointer-events-none opacity-60",
                className
            )}
        >
            {Array.from({ length: max }).map((_, i) => {
                const starValue = i + 1;
                const isActive = starValue <= displayValue;

                return (
                    <button
                        key={i}
                        type="button"
                        disabled={disabled}
                        onMouseEnter={() => setHovered(starValue)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => onChange(starValue)}
                        className={cn(
                            "transition-transform duration-100",
                            !disabled && "hover:scale-110 cursor-pointer"
                        )}
                    >
                        <Star
                            className={cn(
                                "h-7 w-7 transition-colors duration-150",
                                isActive
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-muted-foreground/30 fill-muted-foreground/10"
                            )}
                        />
                    </button>
                );
            })}

            <span className="text-sm text-muted-foreground mr-2">
                {value > 0
                    ? ["", "خیلی بد", "بد", "متوسط", "خوب", "عالی"][value]
                    : "انتخاب کنید"}
            </span>
        </div>
    );
}
