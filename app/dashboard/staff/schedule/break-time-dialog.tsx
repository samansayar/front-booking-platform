"use client";

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TimeButton from "./time-button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import moment from "jalali-moment";
import { useState, type Dispatch, type SetStateAction } from "react";
import { DatePickerPersian } from "@/components/ui/date-picker-persian";

export type BreakForm = {
    date: string;
    startTime: string;
    endTime: string;
    reason: string;
};

interface BreakTimeDialogProps {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    form: BreakForm;
    setForm: Dispatch<SetStateAction<BreakForm>>;
    isLoading?: boolean;
    onSubmit: () => void;
}

export function BreakTimeDialog({
    open,
    onOpenChange,
    form,
    setForm,
    isLoading = false,
    onSubmit,
}: BreakTimeDialogProps) {

    const [dateObj, setDateObj] = useState<Date | undefined>(new Date());

    const handleDateChange = (date?: Date) => {
        setDateObj(date);

        if (date) {
            const formatted = moment(date).format("YYYY-MM-DD");
            setForm((p) => ({ ...p, date: formatted }));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>

            <DialogContent className="space-y-4">

                <DialogHeader>
                    <DialogTitle>افزودن زمان استراحت</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">

                    <Popover>
                        <PopoverTrigger asChild>
                            <Input
                                readOnly
                                placeholder="انتخاب تاریخ"
                                value={
                                    dateObj
                                        ? moment(dateObj).locale("fa").format("jYYYY/jMM/jDD")
                                        : ""
                                }
                            />
                        </PopoverTrigger>

                        <PopoverContent className="p-0 w-auto">
                            <DatePickerPersian
                                value={dateObj}
                                onChange={handleDateChange}
                                compact
                            />
                        </PopoverContent>
                    </Popover>

                    <div className="flex items-center gap-3">

                        <TimeButton
                            value={form.startTime}
                            label="شروع"
                            onChange={(v) =>
                                setForm((p) => ({ ...p, startTime: v }))
                            }
                        />

                        <span className="text-sm text-muted-foreground">تا</span>

                        <TimeButton
                            value={form.endTime}
                            label="پایان"
                            onChange={(v) =>
                                setForm((p) => ({ ...p, endTime: v }))
                            }
                        />

                    </div>

                    <Input
                        placeholder="دلیل (اختیاری)"
                        value={form.reason}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, reason: e.target.value }))
                        }
                    />

                </div>

                <DialogFooter>

                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        انصراف
                    </Button>

                    <Button
                        onClick={onSubmit}
                        disabled={isLoading}
                    >
                        ثبت
                    </Button>

                </DialogFooter>

            </DialogContent>

        </Dialog>
    );
}
