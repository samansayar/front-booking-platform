"use client";

import { useEffect, useMemo, useState } from "react";
import {
  WorkingDayDto,
  useWorkingDaysQuery,
  useUpdateWorkingDaysMutation,
} from "@/lib/queries/working-hours";
import {
  useStaffWorkingDaysQuery,
  useUpdateStaffWorkingDaysMutation,
} from "@/lib/queries/staff-working-hours";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { WorkingDayCard } from "./working-day-card";

export type WeeklyScheduleProps =
  | { variant: "salon"; salonId?: string }
  | { variant: "staff"; salonId?: string; salonStaffId?: string };

export function WeeklySchedule(props: WeeklyScheduleProps) {
  const isStaff = props.variant === "staff";
  const salonId = props.salonId;
  const salonStaffId = isStaff ? props.salonStaffId : undefined;

  const salonDays = useWorkingDaysQuery(!isStaff ? salonId : undefined);
  const staffDays = useStaffWorkingDaysQuery(
    isStaff ? salonId : undefined,
    isStaff ? salonStaffId : undefined
  );

  const data = isStaff ? staffDays.data : salonDays.data;
  const isLoading = isStaff ? staffDays.isLoading : salonDays.isLoading;

  const updateSalon = useUpdateWorkingDaysMutation(!isStaff ? salonId : undefined);
  const updateStaff = useUpdateStaffWorkingDaysMutation(
    isStaff ? salonId : undefined,
    isStaff ? salonStaffId : undefined
  );

  const updateMutation = isStaff ? updateStaff : updateSalon;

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
      onSuccess: () => {
        setOriginalDays(localDays);
        toast.success("ساعت کاری ذخیره شد");
      },
      onError: (e) => {
        toast.error(
          e instanceof Error ? e.message : "ذخیره ساعت کاری ناموفق بود"
        );
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (!salonId || (isStaff && !salonStaffId)) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        ابتدا سالن را از لیست بالا انتخاب کنید.
      </p>
    );
  }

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
        <Save className="ml-2 h-4 w-4" />
        ذخیره تغییرات
      </Button>
    </div>
  );
}
