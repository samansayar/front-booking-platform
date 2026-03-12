"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

import {
    Credenza,
    CredenzaContent,
    CredenzaHeader,
    CredenzaTitle,
    CredenzaFooter,
} from "@/components/ui/credenza";

import { Plus, Trash, Save, Clock } from "lucide-react";

import {
    WorkingDayDto,
    useWorkingDaysQuery,
    useUpdateWorkingDaysMutation,
} from "@/lib/queries/working-hours";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { useBreakTimesStore } from "@/lib/store/break-times-store";
import { useBreakTimesQuery, useDeleteBreakMutation, useCreateBreakMutation } from "@/lib/queries/break-times";
import { Dialog, DialogTitle, DialogHeader, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

export type CreateBreakTimeDto = {
    date: string
    startTime: string
    endTime: string
}

/* ------------------------------------------------------------------ */
/* Constants                                                            */
/* ------------------------------------------------------------------ */

const WEEK_DAYS = [
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه",
    "شنبه",
];

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function addOneHour(time: string): string {
    const [h, m] = time.split(":").map(Number);
    const newHour = (h + 1) % 24;
    return `${String(newHour).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatTime(h: number, m: number): string {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function parseTime(time: string): { h: number; m: number } {
    const [h, m] = time.split(":").map(Number);
    return { h: isNaN(h) ? 0 : h, m: isNaN(m) ? 0 : m };
}

/* ------------------------------------------------------------------ */
/* ScrollColumn                                                         */
/* ------------------------------------------------------------------ */

interface ScrollColumnProps {
    items: string[];
    selectedIndex: number;
    onChange: (index: number) => void;
}

function ScrollColumn({ items, selectedIndex, onChange }: ScrollColumnProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);
    const startY = useRef(0);
    const startScrollTop = useRef(0);
    const animationFrame = useRef<number | null>(null);
    const isScrolling = useRef(false);

    // وقتی selectedIndex از بیرون تغییر کرد، اسکرول رو sync کن
    useEffect(() => {
        const el = containerRef.current;
        if (!el || isScrolling.current) return;
        el.scrollTop = selectedIndex * ITEM_HEIGHT;
    }, [selectedIndex]);

    const snapToNearest = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;

        const rawIndex = el.scrollTop / ITEM_HEIGHT;
        const snappedIndex = Math.round(rawIndex);
        const clamped = Math.max(0, Math.min(items.length - 1, snappedIndex));

        isScrolling.current = true;

        // smooth scroll به موقعیت صحیح
        el.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });

        // بعد از اتمام انیمیشن onChange رو صدا بزن
        setTimeout(() => {
            onChange(clamped);
            isScrolling.current = false;
        }, 200);
    }, [items.length, onChange]);

    // ── Native scroll (touch & wheel) ──────────────────────────────
    const handleScroll = useCallback(() => {
        if (isDragging.current) return;
        if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
        animationFrame.current = requestAnimationFrame(() => {
            // debounce: صبر کن اسکرول تموم بشه
        });
    }, []);

    const handleScrollEnd = useCallback(() => {
        snapToNearest();
    }, [snapToNearest]);

    // ── Mouse drag ──────────────────────────────────────────────────
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        const el = containerRef.current;
        if (!el) return;

        isDragging.current = true;
        startY.current = e.clientY;
        startScrollTop.current = el.scrollTop;
        el.style.cursor = "grabbing";
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging.current) return;
            const el = containerRef.current;
            if (!el) return;
            const delta = startY.current - e.clientY;
            el.scrollTop = startScrollTop.current + delta;
        };

        const handleMouseUp = () => {
            if (!isDragging.current) return;
            isDragging.current = false;
            const el = containerRef.current;
            if (el) el.style.cursor = "grab";
            snapToNearest();
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [snapToNearest]);

    // ── Touch ───────────────────────────────────────────────────────
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        const el = containerRef.current;
        if (!el) return;
        startY.current = e.touches[0].clientY;
        startScrollTop.current = el.scrollTop;
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        const el = containerRef.current;
        if (!el) return;
        const delta = startY.current - e.touches[0].clientY;
        el.scrollTop = startScrollTop.current + delta;
        e.preventDefault();
    }, []);

    const handleTouchEnd = useCallback(() => {
        snapToNearest();
    }, [snapToNearest]);

    return (
        <div className="relative flex flex-col items-center" style={{ height: PICKER_HEIGHT }}>
            {/* سایه بالا */}
            <div
                className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * 2,
                    background: "linear-gradient(to bottom, hsl(var(--background)) 0%, transparent 100%)",
                }}
            />

            {/* هایلایت وسط */}
            <div
                className="absolute left-0 right-0 z-10 pointer-events-none border-y border-primary/30 bg-primary/5 rounded-md"
                style={{
                    top: ITEM_HEIGHT * 2,
                    height: ITEM_HEIGHT,
                }}
            />

            {/* سایه پایین */}
            <div
                className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * 2,
                    background: "linear-gradient(to top, hsl(var(--background)) 0%, transparent 100%)",
                }}
            />

            {/* لیست اسکرول‌شونده */}
            <div
                ref={containerRef}
                className="w-full overflow-y-scroll"
                style={{
                    height: PICKER_HEIGHT,
                    scrollbarWidth: "none",
                    cursor: "grab",
                    // padding بالا و پایین برای اینکه اولین/آخرین آیتم هم وسط قرار بگیره
                    paddingTop: ITEM_HEIGHT * 2,
                    paddingBottom: ITEM_HEIGHT * 2,
                }}
                onScroll={handleScroll}
                onScrollEnd={handleScrollEnd}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <style>{`
                    div::-webkit-scrollbar { display: none; }
                `}</style>
                {items.map((item, idx) => {
                    const distance = Math.abs(idx - selectedIndex);
                    const opacity = distance === 0 ? 1 : distance === 1 ? 0.5 : 0.25;
                    const scale = distance === 0 ? 1 : distance === 1 ? 0.85 : 0.7;

                    return (
                        <div
                            key={item}
                            className="flex items-center justify-center font-mono select-none transition-all duration-150"
                            style={{
                                height: ITEM_HEIGHT,
                                opacity,
                                transform: `scale(${scale})`,
                                fontSize: distance === 0 ? "1.25rem" : "1.3rem",
                                fontWeight: distance === 0 ? 700 : 400,
                                color: distance === 0 ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                            }}
                            onClick={() => {
                                const el = containerRef.current;
                                if (el) el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: "smooth" });
                                setTimeout(() => {
                                    onChange(idx);
                                    isScrolling.current = false;
                                }, 200);
                            }}
                        >
                            {item}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Hours & Minutes arrays                                               */
/* ------------------------------------------------------------------ */

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES_STEP = 15;
const MINUTES = Array.from(
    { length: 60 / MINUTES_STEP },
    (_, i) => String(i * MINUTES_STEP).padStart(2, "0")
);

/* ------------------------------------------------------------------ */
/* TimePickerModal                                                      */
/* ------------------------------------------------------------------ */

interface TimePickerModalProps {
    open: boolean;
    onClose: () => void;
    value: string; // "HH:MM"
    onChange: (value: string) => void;
    title?: string;
}

function TimePickerModal({ open, onClose, value, onChange, title }: TimePickerModalProps) {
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

/* ------------------------------------------------------------------ */
/* TimeButton – دکمه‌ای که modal رو باز می‌کنه                         */
/* ------------------------------------------------------------------ */

interface TimeButtonProps {
    value: string;
    label: string;
    onChange: (v: string) => void;
}

function TimeButton({ value, label, onChange }: TimeButtonProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="outline"
                className="flex items-center gap-2 font-mono text-base min-w-[90px]"
                onClick={() => setOpen(true)}
            >
                <Clock className="w-4 h-4 text-muted-foreground" />
                {value}
            </Button>

            <TimePickerModal
                open={open}
                onClose={() => setOpen(false)}
                value={value}
                onChange={onChange}
                title={label}
            />
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Main Page                                                            */
/* ------------------------------------------------------------------ */

export default function WorkingHoursPage() {
    const [salonId, setSalonId] = useState<string | undefined>(undefined)

    const { data: breaks = [], isLoading: breaksLoading } =
        useBreakTimesQuery(salonId);

    const createBreakMutation = useCreateBreakMutation(salonId);
    const deleteBreakMutation = useDeleteBreakMutation(salonId);

    const [breakOpen, setBreakOpen] = useState(false);

    const [breakForm, setBreakForm] = useState({
        date: "",
        startTime: "12:00",
        endTime: "13:00",
        reason: "",
    });

    // const form = useBreakTimesStore((s) => s.form);
    // const setForm = useBreakTimesStore((s) => s.setForm);
    // const resetForm = useBreakTimesStore((s) => s.resetForm);


    const { data: salons, isLoading: isLoadingSalons } = useMySalonsQuery();
    const { data } = useWorkingDaysQuery(salonId);
    const updateMutation = useUpdateWorkingDaysMutation(salonId);

    const [localDays, setLocalDays] = useState<WorkingDayDto[]>([]);
    const [originalDays, setOriginalDays] = useState<WorkingDayDto[]>([]);

    useEffect(() => {
        if (data) {
            const sorted = [...data].sort((a, b) => a.weekday - b.weekday);
            setLocalDays(sorted);
            setOriginalDays(sorted);
        }
    }, [data]);

    const updateDays = (updater: (prev: WorkingDayDto[]) => WorkingDayDto[]) => {
        setLocalDays((prev) => updater(prev));
    };

    const hasChanges = useMemo(() => {
        return JSON.stringify(localDays) !== JSON.stringify(originalDays);
    }, [localDays, originalDays]);

    const handleSave = () => {
        updateMutation.mutate(localDays, {
            onSuccess: () => {
                setOriginalDays(localDays);
            },
        });
    };

    async function handleCreateBreak() {

        if (!breakForm.date) {
            toast.error("تاریخ را انتخاب کنید");
            return;
        }

        try {

            await createBreakMutation.mutateAsync({
                date: breakForm.date,
                startTime: breakForm.startTime,
                endTime: breakForm.endTime,
            });

            setBreakForm({
                date: "",
                startTime: "12:00",
                endTime: "13:00",
                reason: "",
            });

            setBreakOpen(false);

        } catch (err) {
            console.error(err);
        }
    }


    async function handleDeleteBreak(id: string) {

        try {

            await deleteBreakMutation.mutateAsync(id);

        } catch (err) {

            console.error(err);

        }
    }



    /* ── Loading / Error / Empty ── */

    if (isLoadingSalons) {
        return (
            <div className="p-6 space-y-4">
                {Array.from({ length: 7 }).map((_, i) => (
                    <Card key={i} className="h-24 animate-pulse bg-muted" />
                ))}
            </div>
        );
    }


    return (
        <div className="p-6 space-y-6">

            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>ساعات کاری</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div>
                <Select onValueChange={(value) => setSalonId(value)}>
                    <Label className="mb-1">انتخاب سالن</Label>
                    <SelectTrigger className="mx-auto w-full">
                        <SelectValue placeholder="برای تنظیم ساعت کاری سالن خود را انتخاب کنید." />
                    </SelectTrigger>

                    <SelectContent>
                        {salons?.map((salon) => (
                            <SelectItem key={salon.id + 1} value={salon.id}>
                                {salon.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <Separator />

            {localDays.map((day) => (
                <Card key={day.weekday}>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>{WEEK_DAYS[day.weekday]}</CardTitle>
                            <CardDescription>
                                {day.isClosed
                                    ? "تعطیل"
                                    : `باز · ${day.hours?.length ?? 0} بازه زمانی`}
                            </CardDescription>
                        </div>

                        <Switch
                            checked={!day.isClosed}
                            onCheckedChange={(v) =>
                                updateDays((prev) =>
                                    prev.map((d) =>
                                        d.weekday === day.weekday
                                            ? {
                                                ...d,
                                                isClosed: !v,
                                                hours: v
                                                    ? d.hours?.length
                                                        ? d.hours
                                                        : []
                                                    : d.hours,
                                            }
                                            : d
                                    )
                                )
                            }
                        />
                    </CardHeader>

                    {!day.isClosed && (
                        <CardContent className="space-y-3">
                            {day.hours?.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    هیچ بازه زمانی تعریف نشده است.
                                </p>
                            )}

                            {day.hours?.map((h, i) => (
                                <div key={i} className="flex gap-3 items-center flex-wrap">

                                    <TimeButton
                                        value={h.startTime}
                                        label="ساعت شروع"
                                        onChange={(v) =>
                                            updateDays((prev) =>
                                                prev.map((d) =>
                                                    d.weekday === day.weekday
                                                        ? {
                                                            ...d,
                                                            hours: d.hours?.map((x, idx) =>
                                                                idx === i
                                                                    ? { ...x, startTime: v }
                                                                    : x
                                                            ),
                                                        }
                                                        : d
                                                )
                                            )
                                        }
                                    />

                                    <span className="text-sm text-muted-foreground">تا</span>

                                    <TimeButton
                                        value={h.endTime}
                                        label="ساعت پایان"
                                        onChange={(v) =>
                                            updateDays((prev) =>
                                                prev.map((d) =>
                                                    d.weekday === day.weekday
                                                        ? {
                                                            ...d,
                                                            hours: d.hours?.map((x, idx) =>
                                                                idx === i
                                                                    ? { ...x, endTime: v }
                                                                    : x
                                                            ),
                                                        }
                                                        : d
                                                )
                                            )
                                        }
                                    />

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() =>
                                            updateDays((prev) =>
                                                prev.map((d) =>
                                                    d.weekday === day.weekday
                                                        ? {
                                                            ...d,
                                                            hours: d.hours?.filter(
                                                                (_, idx) => idx !== i
                                                            ),
                                                        }
                                                        : d
                                                )
                                            )
                                        }
                                    >
                                        <Trash className="w-4 h-4 text-destructive" />
                                    </Button>

                                </div>
                            ))}

                            <Separator />

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    updateDays((prev) =>
                                        prev.map((d) => {
                                            if (d.weekday !== day.weekday) return d;

                                            const hours = d.hours ?? [];
                                            const lastHour = hours.at(-1);

                                            const newStart = lastHour ? lastHour.endTime : "09:00";
                                            const newEnd = addOneHour(newStart);

                                            // جلوگیری از duplicate
                                            const exists = hours.some((h) => h.startTime === newStart);
                                            if (exists) return d;

                                            return {
                                                ...d,
                                                hours: [
                                                    ...hours,
                                                    { startTime: newStart, endTime: newEnd },
                                                ],
                                            };
                                        })
                                    )
                                }
                            >
                                <Plus className="w-4 h-4 ml-2" />
                                افزودن بازه
                            </Button>

                        </CardContent>
                    )}
                </Card>
            ))}



            {salonId && (
                <>
                    <Card>

                        <CardHeader className="flex flex-row items-center justify-between">

                            <div>
                                <CardTitle>زمان‌های استراحت</CardTitle>
                                <CardDescription>
                                    زمان‌های تعطیلی یا استراحت خاص برای تاریخ مشخص
                                </CardDescription>
                            </div>

                            <Button
                                size="sm"
                                onClick={() => setBreakOpen(true)}
                            >
                                <Plus className="w-4 h-4 ml-2" />
                                افزودن استراحت
                            </Button>

                        </CardHeader>

                        <CardContent className="space-y-3">

                            {breaksLoading && (
                                <p className="text-sm text-muted-foreground">
                                    در حال دریافت...
                                </p>
                            )}

                            {breaks.length === 0 && !breaksLoading && (
                                <p className="text-sm text-muted-foreground">
                                    هیچ زمان استراحتی ثبت نشده است.
                                </p>
                            )}

                            {breaks.map((b) => (

                                <div
                                    key={b.id}
                                    className="flex items-center justify-between border rounded-lg p-3"
                                >

                                    <div className="space-y-1">

                                        <div className="font-medium">
                                            {b.date}
                                        </div>

                                        <div className="text-sm text-muted-foreground">
                                            {b.startTime} تا {b.endTime}
                                        </div>

                                        {b.reason && (
                                            <div className="text-xs text-muted-foreground">
                                                {b.reason}
                                            </div>
                                        )}

                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDeleteBreak(b.id)}
                                    >
                                        <Trash className="w-4 h-4 text-destructive" />
                                    </Button>

                                </div>

                            ))}

                        </CardContent>

                    </Card>
                    <Button
                        onClick={handleSave}
                        disabled={!hasChanges || updateMutation.isPending}
                    >
                        <Save className="w-4 h-4 ml-2" />
                        {updateMutation.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
                    </Button>
                    <Dialog open={breakOpen} onOpenChange={setBreakOpen}>

                        <DialogContent className="space-y-4">

                            <DialogHeader>
                                <DialogTitle>افزودن زمان استراحت</DialogTitle>
                            </DialogHeader>

                            <div className="space-y-4">

                                <Input
                                    type="date"
                                    value={breakForm.date}
                                    onChange={(e) =>
                                        setBreakForm((p) => ({ ...p, date: e.target.value }))
                                    }
                                />

                                <div className="flex items-center gap-3">

                                    <TimeButton
                                        value={breakForm.startTime}
                                        label="شروع"
                                        onChange={(v) =>
                                            setBreakForm((p) => ({ ...p, startTime: v }))
                                        }
                                    />

                                    <span className="text-sm text-muted-foreground">تا</span>

                                    <TimeButton
                                        value={breakForm.endTime}
                                        label="پایان"
                                        onChange={(v) =>
                                            setBreakForm((p) => ({ ...p, endTime: v }))
                                        }
                                    />

                                </div>

                                <Input
                                    placeholder="دلیل (اختیاری)"
                                    value={breakForm.reason}
                                    onChange={(e) =>
                                        setBreakForm((p) => ({ ...p, reason: e.target.value }))
                                    }
                                />

                            </div>

                            <DialogFooter>

                                <Button
                                    variant="outline"
                                    onClick={() => setBreakOpen(false)}
                                >
                                    انصراف
                                </Button>

                                <Button
                                    onClick={handleCreateBreak}
                                    disabled={createBreakMutation.isPending}
                                >
                                    ثبت
                                </Button>

                            </DialogFooter>

                        </DialogContent>

                    </Dialog>
                </>
            )}



        </div>
    );
}
