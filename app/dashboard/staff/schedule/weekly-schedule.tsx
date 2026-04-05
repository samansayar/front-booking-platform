"use client";

import { useEffect, useMemo, useState } from "react";
import { WorkingDayDto, useWorkingDaysQuery, useUpdateWorkingDaysMutation } from "@/lib/queries/working-hours";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

import { WorkingDayCard } from "./working-day-card";

export function WeeklySchedule({ salonId }: { salonId?: string }) {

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

    const hasChanges = useMemo(() => {
        return JSON.stringify(localDays) !== JSON.stringify(originalDays);
    }, [localDays, originalDays]);

    const handleSave = () => {
        updateMutation.mutate(localDays, {
            onSuccess: () => setOriginalDays(localDays),
        });
    };

    return (
        <div className="space-y-4">

            {localDays.map((day) => (
                <WorkingDayCard
                    key={day.weekday}
                    day={day}
                    setLocalDays={setLocalDays}
                />
            ))}

            <Button
                onClick={handleSave}
                disabled={!hasChanges || updateMutation.isPending}
            >
                <Save className="w-4 h-4 ml-2" />
                ذخیره تغییرات
            </Button>

        </div>
    );
}
