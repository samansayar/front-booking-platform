"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash } from "lucide-react";
import { useBreakTimesQuery, useDeleteBreakMutation } from "@/lib/queries/break-times";
import {
  useStaffBreakTimesQuery,
  useDeleteStaffBreakMutation,
} from "@/lib/queries/staff-working-hours";
import moment from "jalali-moment";

const WEEKDAY_FA = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
  "شنبه",
];

export type BreakTimesListProps =
  | { mode: "salon"; salonId?: string; onOpenChange: () => void }
  | {
      mode: "staff";
      salonId?: string;
      salonStaffId?: string;
      onOpenChange: () => void;
    };

function formatBreakLabel(
  mode: "salon" | "staff",
  b: { date?: string | null; weekday?: number | null }
): string {
  if (mode === "salon" && b.date) {
    return moment(b.date).locale("fa").format("jYYYY/jMM/jDD");
  }
  if (mode === "staff") {
    if (b.date) {
      return moment(b.date).locale("fa").format("jYYYY/jMM/jDD");
    }
    if (b.weekday != null && b.weekday >= 0 && b.weekday <= 6) {
      return `هر هفته · ${WEEKDAY_FA[b.weekday]}`;
    }
  }
  return "—";
}

export function BreakTimesList(props: BreakTimesListProps) {
  const salonId = props.salonId;

  const { data: salonBreaks = [] } = useBreakTimesQuery(
    props.mode === "salon" ? salonId : undefined
  );
  const deleteSalonBreak = useDeleteBreakMutation(
    props.mode === "salon" ? salonId : undefined
  );

  const { data: staffBreaks = [] } = useStaffBreakTimesQuery(
    props.mode === "staff" ? salonId : undefined,
    props.mode === "staff" ? props.salonStaffId : undefined
  );
  const deleteStaffBreak = useDeleteStaffBreakMutation(
    props.mode === "staff" ? salonId : undefined,
    props.mode === "staff" ? props.salonStaffId : undefined
  );

  const breaks =
    props.mode === "salon"
      ? salonBreaks
      : staffBreaks.map((x) => ({
          id: x.id,
          date: x.date ?? null,
          weekday: x.weekday ?? null,
          startTime: x.startTime,
          endTime: x.endTime,
        }));

  const deleteMutation =
    props.mode === "salon" ? deleteSalonBreak : deleteStaffBreak;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>زمان‌های استراحت</CardTitle>
          <CardDescription>
            {props.mode === "staff"
              ? "استراحت شخصی شما در این سالن"
              : "زمان‌های تعطیلی یا استراحت سالن"}
          </CardDescription>
        </div>

        <Button size="sm" onClick={props.onOpenChange}>
          <Plus className="ml-2 h-4 w-4" />
          افزودن استراحت
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {breaks.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-4">
            استراحتی ثبت نشده است.
          </p>
        ) : (
          breaks.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <div className="font-medium">
                  {formatBreakLabel(props.mode, b)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {b.startTime} تا {b.endTime}
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={() => deleteMutation.mutate(b.id)}
                disabled={deleteMutation.isPending}
              >
                <Trash className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
