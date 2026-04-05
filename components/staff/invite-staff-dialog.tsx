// app/dashboard/salons/staff/components/invite-staff-dialog.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus } from "lucide-react";
import { useInviteStaffMutation } from "@/lib/queries/staff";
import { toast } from "sonner";

interface InviteStaffDialogProps {
    salonId: string;
}

export function InviteStaffDialog({ salonId }: InviteStaffDialogProps) {
    const [open, setOpen] = useState(false);
    const [mobile, setMobile] = useState("");
    const [title, setTitle] = useState("");

    const inviteMutation = useInviteStaffMutation();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        inviteMutation.mutate(
            { salonId, mobile, title: title },
            {
                onSuccess: () => {
                    toast.success("دعوت‌نامه ارسال شد");
                    setOpen(false);
                    setMobile("");
                    setTitle("");
                },
                onError: (err) => {
                    toast.error(err.message);
                }
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="h-4 w-4 ml-2" />
                    دعوت پرسنل
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>دعوت پرسنل جدید</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="mobile">شماره موبایل</Label>
                        <Input
                            id="mobile"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            placeholder="09123456789"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="title">عنوان شغلی (اختیاری)</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="مثلا: ناخن‌کار"
                        />
                    </div>
                    <Button type="submit" className="w-full" disabled={inviteMutation.isPending}>
                        ارسال دعوت‌نامه
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
