// app/dashboard/salons/staff/components/invitations-list.tsx
"use client";

import type { StaffInvitation } from "@/lib/api/staff.api";
import { InvitationCard } from "./invitations-card";

interface InvitationsListProps {
    invitations: StaffInvitation[];
}

export function InvitationsList({ invitations }: InvitationsListProps) {
    if (invitations.length === 0) {
        return (
            <p className="text-sm text-muted-foreground text-center py-8">
                دعوت‌نامه‌ای ارسال نشده است
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {invitations.map((inv) => (
                <InvitationCard key={inv.id} invitation={inv} />
            ))}
        </div>
    );
}
