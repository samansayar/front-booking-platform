// app/dashboard/salons/staff/components/update-role-dialog.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Staff } from "@/lib/api/staff.api";
import { useUpdateStaffRoleMutation } from "@/lib/queries/staff";
import { useState } from "react";
import { toast } from "sonner";

interface UpdateRoleDialogProps {
    staff: Staff;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function UpdateRoleDialog({ staff, open, onOpenChange }: UpdateRoleDialogProps) {
    const [role, setRole] = useState<"STAFF" | "MANAGER">(staff.role);
    const updateRole = useUpdateStaffRoleMutation();

    const handleSubmit = () => {
        updateRole.mutate(
            { staffId: staff.id, role },
            {
                onSuccess: () => {
                    toast("نقش پرسنل تغییر کرد");
                    onOpenChange(false);
                },
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>تغییر نقش {staff.user.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <RadioGroup value={role} onValueChange={(v) => setRole(v as any)}>
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="STAFF" id="staff" />
                            <Label htmlFor="staff">پرسنل</Label>
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="MANAGER" id="manager" />
                            <Label htmlFor="manager">مدیر</Label>
                        </div>
                    </RadioGroup>
                    <Button onClick={handleSubmit} className="w-full" disabled={updateRole.isPending}>
                        ذخیره تغییرات
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
