// app/dashboard/salons/staff/components/staff-info.tsx
import { RoleBadge, StatusBadge } from "./staff-badges";

interface StaffInfoProps {
    name: string;
    mobile: string;
    title?: string | null;
    role: "MANAGER" | "STAFF";
    status: "ACCEPTED" | "REJECTED";
}

export function StaffInfo({ name, mobile, title, role, status }: StaffInfoProps) {
    return (
        <div className="flex-1 min-w-0 space-y-1">
            {/* ردیف اول: نام + بج‌ها */}
            <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-semibold text-foreground truncate leading-none">
                    {name}
                </span>
                <RoleBadge role={role} />
                <StatusBadge status={status} />
            </div>

            {/* ردیف دوم: موبایل و عنوان */}
            <div className="flex items-center gap-2">
                <span
                    dir="ltr"
                    className="text-[11px] text-muted-foreground font-mono tracking-tight"
                >
                    {mobile}
                </span>
                {title && (
                    <>
                        <span className="text-muted-foreground/40 text-[10px]">•</span>
                        <span className="text-[11px] text-muted-foreground truncate">
                            {title}
                        </span>
                    </>
                )}
            </div>
        </div>
    );
}
