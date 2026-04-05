// app/dashboard/salons/staff/components/invitation-card.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RotateCw, X } from "lucide-react";
import type { StaffInvitation } from "@/lib/api/staff.api";
import { useCancelInvitationMutation, useResendInvitationMutation } from "@/lib/queries/staff";
import { toast } from "sonner";

interface InvitationCardProps {
    invitation: StaffInvitation;
}

export function InvitationCard({ invitation }: InvitationCardProps) {
    const cancelMutation = useCancelInvitationMutation();
    const resendMutation = useResendInvitationMutation();

    const handleCancel = () => {
        cancelMutation.mutate(
            { invitationId: invitation.id, salonId: invitation.salonId },
            {
                onSuccess: () => {
                    toast("دعوت‌نامه لغو شد");
                },
            }
        );
    };

    const handleResend = () => {
        resendMutation.mutate(invitation.id, {
            onSuccess: () => {
                toast("دعوت‌نامه مجدداً ارسال شد");
            },
        });
    };

    const statusMap = {
        PENDING: { label: "در انتظار", variant: "secondary" as const },
        ACCEPTED: { label: "پذیرفته شده", variant: "default" as const },
        REJECTED: { label: "رد شده", variant: "destructive" as const },
        CANCELLED: { label: "لغو شده", variant: "outline" as const },
    };

    const status = statusMap[invitation.status];

    return (
        <Card className="p-4">
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <span className="font-medium">{invitation.mobile}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                    {invitation.title && (
                        <p className="text-sm text-muted-foreground mt-1">{invitation.title}</p>
                    )}
                </div>

                {invitation.status === "PENDING" && (
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleResend}
                            disabled={resendMutation.isPending}
                        >
                            <RotateCw className="h-4 w-4" />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancel}
                            disabled={cancelMutation.isPending}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </Card>
    );
}
