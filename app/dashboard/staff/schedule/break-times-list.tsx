"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash } from "lucide-react";

import { useBreakTimesQuery, useDeleteBreakMutation } from "@/lib/queries/break-times";
import moment from "jalali-moment";
import { WorkingDayDto } from "@/lib/queries/working-hours";

export function BreakTimesList({ salonId, onOpenchange }: { salonId?: string, onOpenchange: () => void }) {

    const { data: breaks = [] } = useBreakTimesQuery(salonId);
    const deleteBreakMutation = useDeleteBreakMutation(salonId);
    return (
        <Card>

            <CardHeader className="flex flex-row items-center justify-between">

                <div>
                    <CardTitle>زمان‌های استراحت</CardTitle>
                    <CardDescription>
                        زمان‌های تعطیلی یا استراحت خاص
                    </CardDescription>
                </div>

                <Button size="sm" onClick={onOpenchange}>
                    <Plus className="w-4 h-4 ml-2" />
                    افزودن استراحت
                </Button>

            </CardHeader>

            <CardContent className="space-y-3">

                {breaks.map((b) => (

                    <div
                        key={b.id}
                        className="flex items-center justify-between border rounded-lg p-3"
                    >

                        <div>

                            <div className="font-medium">{moment(b.date).locale("fa").format("jYYYY/jMM/jDD")}</div>


                            <div className="text-sm text-muted-foreground">
                                {b.startTime} تا {b.endTime}
                            </div>

                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteBreakMutation.mutate(b.id)}
                        >
                            <Trash className="w-4 h-4 text-destructive" />
                        </Button>

                    </div>

                ))}

            </CardContent>

        </Card>
    );
}
