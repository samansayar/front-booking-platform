// src/components/notifications/staff-invitation/StaffInvitationActions.tsx
"use client"

import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRespondInvitationMutation } from "@/lib/queries/staff"
import { InvitationStatus } from "@/lib/types"

interface StaffInvitationActionsProps {
    invitationId: string
    onDone?: () => void
}

export function StaffInvitationActions({
    invitationId,
    onDone,
}: StaffInvitationActionsProps) {
    const { mutate: respond, isPending } = useRespondInvitationMutation()

    const handleAccept = () => {
        respond(
            {
                id: invitationId,
                dto: { status: InvitationStatus.ACCEPTED },
            },
            { onSuccess: onDone }
        )
    }

    const handleReject = () => {
        respond(
            {
                id: invitationId,
                dto: { status: InvitationStatus.REJECTED },
            },
            { onSuccess: onDone }
        )
    }

    return (
        <div className="flex items-center gap-2 mt-2">
            <Button
                size="sm"
                variant="default"
                disabled={isPending}
                onClick={handleAccept}
                className="h-7 px-3 text-xs gap-1.5 flex-1"
            >
                <Check className="w-3 h-3" />
                قبول دعوت
            </Button>

            <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={handleReject}
                className="h-7 px-3 text-xs gap-1.5 flex-1 text-destructive border-destructive/40 hover:bg-destructive/10"
            >
                <X className="w-3 h-3" />
                رد کردن
            </Button>
        </div>
    )
}
