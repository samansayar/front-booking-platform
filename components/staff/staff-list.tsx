// app/dashboard/salons/staff/components/staff-list.tsx
"use client";

import { StaffCard } from "./staff-card";
import type { Staff } from "@/lib/api/staff.api";
import { StaffEmptyState } from "./staff-empty-state";

interface StaffListProps {
  staff: Staff[];
}

export function StaffList({ staff }: StaffListProps) {
  if (staff.length === 0) {
    return <StaffEmptyState />;
  }

  return (
    <div className="space-y-3">
      {staff.map((member) => (
        <StaffCard key={member.id} staff={member} />
      ))}
    </div>
  );
}
