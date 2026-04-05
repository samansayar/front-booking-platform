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
import { addOneHour, WEEK_DAYS } from "@/lib/utils";
import TimeButton from "../staff/schedule/time-button";
import { BreakTimeDialog } from "../staff/schedule/break-time-dialog";
import { BreakTimesList } from "../staff/schedule/break-times-list";

export type CreateBreakTimeDto = {
    date: string
    startTime: string
    endTime: string
}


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
                    <Button
                        onClick={handleSave}
                        disabled={!hasChanges || updateMutation.isPending}
                    >
                        <Save className="w-4 h-4 ml-2" />
                        {updateMutation.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
                    </Button>

                    <BreakTimesList
                        mode="salon"
                        salonId={salonId}
                        onOpenChange={() => setBreakOpen(true)}
                    />
                    <BreakTimeDialog
                        open={breakOpen}
                        onOpenChange={setBreakOpen}
                        form={breakForm}
                        setForm={setBreakForm}
                        isLoading={createBreakMutation.isPending}
                        onSubmit={handleCreateBreak}
                    />
                </>
            )}



        </div>
    );
}
