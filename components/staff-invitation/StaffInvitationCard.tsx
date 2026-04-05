// src/components/notifications/staff-invitation/StaffInvitationCard.tsx
"use client"

import { Building2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { StaffInvitationActions } from "./StaffInvitationActions"
import { InvitationStatus } from "@/lib/types"
import { useMyInvitationsQuery } from "@/lib/queries/staff"

interface StaffInvitationCardProps {
    invitationId: string
    salonName: string
    onClose: () => void
}

export function StaffInvitationCard({
    invitationId,
    salonName,
    onClose,
}: StaffInvitationCardProps) {
    // وضعیت واقعی را از cache بخوانیم
    const { data: invitations } = useMyInvitationsQuery(true)
    const invitation = invitations?.find((inv) => inv.id === invitationId)

    const isPending = !invitation || invitation.status === InvitationStatus.PENDING
    const isAccepted = invitation?.status === InvitationStatus.ACCEPTED
    const isRejected = invitation?.status === InvitationStatus.REJECTED

    return (
        <div className="rounded-lg border bg-muted/30 p-3 mt-1.5">
            {/* هدر کارت */}
            <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs font-medium text-foreground line-clamp-1">
                    {salonName}
                </span>
            </div>

            {/* وضعیت پس از پاسخ */}
            {isAccepted && (
                <Badge
                    variant="outline"
                    className="text-xs border-green-500/40 text-green-600 bg-green-500/10 mt-1"
                >
                    ✓ دعوت پذیرفته شد
                </Badge>
            )}

            {isRejected && (
                <Badge
                    variant="outline"
                    className="text-xs border-destructive/40 text-destructive bg-destructive/10 mt-1"
                >
                    ✗ دعوت رد شد
                </Badge>
            )}

            {/* دکمه‌های اکشن فقط برای pending */}
            {isPending && (
                <StaffInvitationActions
                    invitationId={invitationId}
                    onDone={() => {
                        // sheet را نبند، بگذار کاربر وضعیت را ببیند
                    }}
                />
            )}
        </div>
    )
}
