"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Trash, Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { WorkingDayDto } from "@/lib/queries/working-hours";
import TimeButton from "./time-button";
import { addOneHour } from "@/lib/utils";


const WEEK_DAYS = [
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه",
    "شنبه",
];

export function WorkingDayCard({
    day,
    setLocalDays
}: {
    day: WorkingDayDto
    setLocalDays: any
}) {

    const updateDays = (updater: (prev: WorkingDayDto[]) => WorkingDayDto[]) => {
        setLocalDays((prev) => updater(prev));
    };

    return (
        <Card>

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
                        updateDays((prev: WorkingDayDto[]) =>
                            prev.map((d) =>
                                d.weekday === day.weekday
                                    ? { ...d, isClosed: !v }
                                    : d
                            )
                        )
                    }
                />

            </CardHeader>

            {!day.isClosed && (
                <CardContent className="space-y-3">

                    {day.hours?.map((h, i) => (

                        <div key={i} className="flex gap-3 items-center">

                            <TimeButton
                                value={h.startTime}
                                label="ساعت شروع"
                                onChange={(v) =>
                                    updateDays((prev: WorkingDayDto[]) =>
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

                            <TimeButton
                                value={h.endTime}
                                label="ساعت پایان"
                                onChange={(v) =>
                                    updateDays((prev: WorkingDayDto[]) =>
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
                                    updateDays((prev: WorkingDayDto[]) =>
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
                        type="button"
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
    );
}
