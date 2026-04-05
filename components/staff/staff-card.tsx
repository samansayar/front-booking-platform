// app/dashboard/salons/staff/components/staff-card.tsx
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { StaffAvatar } from "./staff-avatar";
import { StaffInfo } from "./staff-info";
import { RemoveConfirmDialog } from "./remove-confirm-dialog";
import { UpdateRoleDialog } from "./update-role-dialog";

import {
    useRemoveStaffMutation,
    useUpdateStaffStatusMutation,
} from "@/lib/queries/staff";
import { Staff } from "@/lib/api/staff.api";
import { StaffActionsMenu } from "./staff-acrions-menu";

interface StaffCardProps {
    staff: Staff;
}

export function StaffCard({ staff }: StaffCardProps) {
    const [roleDialogOpen, setRoleDialogOpen] = useState(false);
    const [removeDialogOpen, setRemoveDialogOpen] = useState(false);

    const updateStatus = useUpdateStaffStatusMutation();
    const removeStaff = useRemoveStaffMutation();

    const handleToggleStatus = () => {
        const newStatus = staff.status === "ACCEPTED" ? "REJECTED" : "ACCEPTED";
        updateStatus.mutate(
            { staffId: staff.id, status: newStatus },
            {
                onSuccess: () => {
                    toast.success(
                        newStatus === "ACCEPTED" ? "پرسنل فعال شد" : "پرسنل غیرفعال شد"
                    );
                },
                onError: () => toast.error("خطا در تغییر وضعیت"),
            }
        );
    };

    const handleRemoveConfirm = () => {
        removeStaff.mutate(
            { staffId: staff.id, salonId: staff.salonId },
            {
                onSuccess: () => {
                    toast.success("پرسنل حذف شد");
                    setRemoveDialogOpen(false);
                },
                onError: () => toast.error("خطا در حذف پرسنل"),
            }
        );
    };

    const isInactive = staff.status === "REJECTED";
    return (
        <>
            <Card
                className={cn(
                    "relative overflow-hidden",
                    // ─── فشردگی بیشتر برای موبایل ───
                    "px-3 py-2.5",
                    "transition-all duration-150",
                    "active:scale-[0.99] hover:shadow-sm",
                    // ─── وضعیت غیرفعال ───
                    isInactive && "opacity-60"
                )}
            >
                {/* نوار نازک رنگی - نشانگر نقش */}
                <div
                    className={cn(
                        "absolute right-0 top-2 bottom-2 w-0.5 rounded-full",
                        staff.role === "MANAGER" ? "bg-amber-400" : "bg-sky-400",
                        isInactive && "bg-zinc-300"
                    )}
                />

                <div className="flex items-center gap-2.5 pr-2">
                    <StaffAvatar
                        name={staff?.user?.name}
                        avatar={staff?.user?.avatar}
                        isActive={!isInactive}
                    />

                    <StaffInfo
                        name={staff.user.name}
                        mobile={staff.user.mobile}
                        title={staff.title}
                        role={staff.role}
                        status={staff.status}
                    />

                    <StaffActionsMenu
                        staff={staff}
                        onChangeRole={() => setRoleDialogOpen(true)}
                        onToggleStatus={handleToggleStatus}
                        onRemove={() => setRemoveDialogOpen(true)}
                        isStatusLoading={updateStatus.isPending}
                    />
                </div>

                {/* لودینگ بار */}
                {updateStatus.isPending && (
                    <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden bg-primary/10">
                        <div className="h-full w-1/2 bg-primary/60 animate-[slide_1s_ease-in-out_infinite]" />
                    </div>
                )}
            </Card>

            <UpdateRoleDialog
                staff={staff}
                open={roleDialogOpen}
                onOpenChange={setRoleDialogOpen}
            />

            <RemoveConfirmDialog
                open={removeDialogOpen}
                onOpenChange={setRemoveDialogOpen}
                staffName={staff.user.name}
                onConfirm={handleRemoveConfirm}
                isLoading={removeStaff.isPending}
            />
        </>
    );
}
