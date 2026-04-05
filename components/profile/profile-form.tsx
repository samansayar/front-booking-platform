"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerPersian } from "@/components/ui/date-picker-persian";
import { useUpdateProfile } from "@/lib/queries/profile";

export function ProfileForm({ user, disabled }: any) {

    const { mutate, isPending } = useUpdateProfile();

    const [birthDate, setBirthDate] = useState<Date | null>(
        user?.birthDate ? new Date(user.birthDate) : null
    );

    const form = useForm({
        defaultValues: {
            name: user?.name ?? "",
            city: user?.city ?? "",
            province: user?.province ?? "",
            salonNote: user?.salonNote ?? "",
        },
    });

    function onSubmit(values: any) {
        mutate({
            ...values,
            birthDate: birthDate?.toISOString(),
        });
    }

    const isLocked = disabled || isPending;

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-6"
        >

            <Input
                placeholder="نام"
                disabled={isLocked}
                {...form.register("name")}
            />

            <Input
                placeholder="استان"
                disabled={isLocked}
                {...form.register("province")}
            />

            <Input
                placeholder="شهر"
                disabled={isLocked}
                {...form.register("city")}
            />

            {/* birthdate */}

            <div>
                <p className="mb-2 text-sm font-medium text-foreground">
                    تاریخ تولد
                </p>

                <DatePickerPersian
                    value={birthDate || new Date()}
                    onChange={(d) => setBirthDate(d)}
                    calendarProps={{
                        className: "rounded-xl border",
                    }}
                />
            </div>

            {/* salon note */}

            <textarea
                placeholder="یادداشت برای سالن (مثلا پوست حساس دارم)"
                disabled={isLocked}
                className="w-full rounded-xl border p-3 text-sm"
                {...form.register("salonNote")}
            />

            <Button disabled={isLocked}>
                {isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </Button>

        </form>
    );
}
