// front-booking-platform/components/booking/slot-picker.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Empty,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    EmptyDescription,
} from "@/components/ui/empty";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

type SlotPickerProps = {
    slots: string[] | undefined;
    isLoading: boolean;
    isError: boolean;
    selectedSlot: string;
    onSelect: (slot: string) => void;
};

export function SlotPicker({
    slots,
    isLoading,
    isError,
    selectedSlot,
    onSelect,
}: SlotPickerProps) {

    const uniqueSlots = useMemo(() => {
        if (!slots) return [];
        return [...new Set(slots)];
    }, [slots]);

    if (isLoading) {
        return (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 rounded-lg" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <Empty className="border border-dashed py-8">
                <EmptyHeader>
                    <EmptyTitle className="text-sm">خطا در دریافت وقت‌ها</EmptyTitle>
                    <EmptyDescription className="text-xs">
                        لطفاً تاریخ دیگری انتخاب کنید یا بعداً تلاش کنید.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }

    if (uniqueSlots.length === 0) {
        return (
            <Empty className="border border-dashed py-8">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <Clock className="size-5" />
                    </EmptyMedia>
                    <EmptyTitle className="text-sm">وقت خالی موجود نیست</EmptyTitle>
                    <EmptyDescription className="text-xs">
                        در این تاریخ وقت خالی وجود ندارد. لطفاً تاریخ دیگری انتخاب کنید.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }

    return (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
            {uniqueSlots.map((slot, index) => (
                <Button
                    key={`${slot}-${index}`}
                    variant={selectedSlot === slot ? "default" : "outline"}
                    size="sm"
                    className={cn(
                        "tabular-nums",
                        selectedSlot === slot && "ring-2 ring-primary/30"
                    )}
                    onClick={() => onSelect(slot)}
                >
                    {slot}
                </Button>
            ))}
        </div>
    );
}
