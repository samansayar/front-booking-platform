import { useState } from "react";
import { toast } from "sonner";
import { Loader2, CalendarClock } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useRescheduleBookingMutation } from "@/lib/queries/bookings";
import { Booking } from "@/lib/queries/bookings"; // تایپ بوکینگ شما

interface RescheduleDialogProps {
    booking: Booking;
    children: React.ReactNode;
}

export default function RescheduleDialog({ booking, children }: RescheduleDialogProps) {
    const [isOpen, setIsOpen] = useState(false);

    // استیت‌های فرم (در دنیای واقعی بهتر است از react-hook-form و کامپوننت تقویم استفاده شود)
    const [newDate, setNewDate] = useState("");
    const [newStartTime, setNewStartTime] = useState("");

    const rescheduleMutation = useRescheduleBookingMutation();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!newDate || !newStartTime) {
            toast.error("لطفاً تاریخ و ساعت جدید را انتخاب کنید.");
            return;
        }

        rescheduleMutation.mutate(
            {
                bookingId: booking.id,
                data: {
                    customerMobile: booking.customerMobile, // ارسال موبایل مشتری متصل به نوبت
                    date: newDate,
                    startTime: newStartTime,
                },
            },
            {
                onSuccess: () => {
                    toast.success("زمان نوبت با موفقیت تغییر کرد.");
                    setIsOpen(false);
                },
                onError: (error) => {
                    toast.error((error as Error).message || "خطا در تغییر زمان");
                },
            }
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent dir="rtl" className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>تغییر زمان نوبت</DialogTitle>
                    <DialogDescription>
                        زمان جدیدی برای نوبت {booking.customerName} انتخاب کنید.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <Label>تاریخ جدید</Label>
                        <Input
                            type="date"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]} // جلوگیری از انتخاب تاریخ گذشته
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>ساعت جدید</Label>
                        <Input
                            type="time"
                            value={newStartTime}
                            onChange={(e) => setNewStartTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsOpen(false)}
                            disabled={rescheduleMutation.isPending}
                        >
                            انصراف
                        </Button>
                        <Button
                            type="submit"
                            disabled={rescheduleMutation.isPending}
                            className="gap-2"
                        >
                            {rescheduleMutation.isPending ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <CalendarClock className="size-4" />
                            )}
                            ثبت زمان جدید
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
