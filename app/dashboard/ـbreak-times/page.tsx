"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from "@/components/ui/select";

type BreakTime = {
    id: string;
    date: string;
    startTime?: string;
    endTime?: string;
    reason?: string;
};

export default function BreakTimesPage() {
    const [salonId, setSalonId] = useState<string | undefined>(undefined)

    const [breaks, setBreaks] = useState<BreakTime[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    const [form, setForm] = useState({
        date: "",
        startTime: "",
        endTime: "",
        reason: "",
    });

    const { data: salons, isLoading: isLoadingSalons } = useMySalonsQuery();

    async function fetchBreaks() {
        try {
            setLoading(true);

            const res = await fetch(
                `http://localhost:3000/api/v1/working-hours/salons/${salonId}/break-times`
            );

            const data = await res.json();

            setBreaks(data ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (salonId) fetchBreaks();
    }, [salonId]);

    async function createBreak() {
        try {
            const res = await fetch(
                `http://localhost:3000/api/v1/working-hours/salons/${salonId}/break-times`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            if (!res.ok) throw new Error("failed");

            const newBreak = await res.json();

            setBreaks((prev) => [...prev, newBreak]);

            setForm({
                date: "",
                startTime: "",
                endTime: "",
                reason: "",
            });

            setOpen(false);
        } catch (err) {
            console.error(err);
        }
    }

    async function deleteBreak(id: string) {
        try {
            await fetch(
                `http://localhost:3000/api/v1/working-hours/salons/${salonId}/break-times/${id}`,
                {
                    method: "DELETE",
                }
            );

            setBreaks((prev) => prev.filter((b) => b.id !== id));
        } catch (err) {
            console.error(err);
        }
    }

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
                        <BreadcrumbPage>زمان استراحت</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div>
                <Select onValueChange={(value) => setSalonId(value)}>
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

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>زمان استراحت</CardTitle>
                        <CardDescription>
                            تعریف زمان استراحت یا تعطیلی در تاریخ مشخص
                        </CardDescription>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>افزودن استراحت</Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>افزودن زمان استراحت</DialogTitle>
                            </DialogHeader>

                            <div className="space-y-4">
                                <div>
                                    <Label>تاریخ</Label>
                                    <Input
                                        type="date"
                                        value={form.date}
                                        onChange={(e) =>
                                            setForm({ ...form, date: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>شروع</Label>
                                        <Input
                                            type="time"
                                            value={form.startTime}
                                            onChange={(e) =>
                                                setForm({ ...form, startTime: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <Label>پایان</Label>
                                        <Input
                                            type="time"
                                            value={form.endTime}
                                            onChange={(e) =>
                                                setForm({ ...form, endTime: e.target.value })
                                            }
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label>توضیح</Label>
                                    <Input
                                        placeholder="اختیاری"
                                        value={form.reason}
                                        onChange={(e) =>
                                            setForm({ ...form, reason: e.target.value })
                                        }
                                    />
                                </div>

                                <Button className="w-full" onClick={createBreak}>
                                    ذخیره
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </CardHeader>

                <CardContent>
                    {loading ? (
                        <p className="text-sm text-zinc-500">در حال بارگذاری...</p>
                    ) : breaks.length === 0 ? (
                        <p className="text-sm text-zinc-500">
                            هنوز زمان استراحتی تعریف نشده است
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {breaks.map((b) => (
                                <div
                                    key={b.id}
                                    className="flex items-center justify-between border rounded-lg p-3"
                                >
                                    <div className="text-sm space-y-1">
                                        <div className="font-medium">{b.date}</div>

                                        {b.startTime && (
                                            <div className="text-zinc-500">
                                                {b.startTime} - {b.endTime}
                                            </div>
                                        )}

                                        {b.reason && (
                                            <div className="text-xs text-zinc-400">
                                                {b.reason}
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => deleteBreak(b.id)}
                                    >
                                        حذف
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
