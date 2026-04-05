"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

import {
    Credenza,
    CredenzaContent,
    CredenzaHeader,
    CredenzaTitle,
    CredenzaFooter,
} from "@/components/ui/credenza"
import { formatTime, HOURS, MINUTES, MINUTES_STEP, parseTime } from "@/lib/utils";
import ScrollColumn from "./scroll-column";


interface TimePickerModalProps {
    open: boolean;
    onClose: () => void;
    value: string; // "HH:MM"
    onChange: (value: string) => void;
    title?: string;
}

export default function TimePickerModal({ open, onClose, value, onChange, title }: TimePickerModalProps) {
    const { h: initH, m: initM } = parseTime(value);

    const [hourIndex, setHourIndex] = useState(initH);
    const [minuteIndex, setMinuteIndex] = useState(
        Math.round(initM / MINUTES_STEP) % MINUTES.length
    );

    // وقتی modal باز میشه، مقدار رو reset کن
    useEffect(() => {
        if (open) {
            const { h, m } = parseTime(value);
            setHourIndex(h);
            setMinuteIndex(Math.round(m / MINUTES_STEP) % MINUTES.length);
        }
    }, [open, value]);

    const handleConfirm = () => {
        const selectedMinute = parseInt(MINUTES[minuteIndex], 10);
        onChange(formatTime(hourIndex, selectedMinute));
        onClose();
    };

    return (
        <Credenza open={open} onOpenChange={(v) => !v && onClose()}>
            <CredenzaContent className="lg:max-w-xs mx-auto">
                <CredenzaHeader>
                    <CredenzaTitle className="text-center">
                        {title ?? "انتخاب ساعت"}
                    </CredenzaTitle>
                </CredenzaHeader>

                <div className="flex items-center justify-center gap-2 px-6 py-4">
                    {/* دقیقه - سمت راست (RTL) */}
                    <div className="w-24">
                        <ScrollColumn
                            items={MINUTES}
                            selectedIndex={minuteIndex}
                            onChange={setMinuteIndex}
                        />
                    </div>

                    <span className="text-2xl font-bold text-muted-foreground mb-1">:</span>

                    {/* ساعت - سمت چپ (RTL) */}
                    <div className="w-24">
                        <ScrollColumn
                            items={HOURS}
                            selectedIndex={hourIndex}
                            onChange={setHourIndex}
                        />
                    </div>
                </div>

                {/* نمایش زمان انتخاب‌شده */}
                <div className="text-center text-3xl font-mono font-bold text-primary pb-2">
                    {HOURS[hourIndex]}:{MINUTES[minuteIndex]}
                </div>

                <CredenzaFooter className="flex gap-2 px-6 pb-6">
                    <Button variant="outline" className="flex-1" onClick={onClose}>
                        انصراف
                    </Button>
                    <Button className="flex-1" onClick={handleConfirm}>
                        تأیید
                    </Button>
                </CredenzaFooter>
            </CredenzaContent>
        </Credenza>
    );
}
