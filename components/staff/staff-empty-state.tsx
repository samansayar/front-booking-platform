// app/dashboard/salons/staff/components/staff-empty-state.tsx
import { Users } from "lucide-react";

export function StaffEmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">هنوز پرسنلی اضافه نشده</h3>
            <p className="text-sm text-muted-foreground mt-2">
                با دکمه &quot;{"دعوت پرسنل"}&quot; اولین عضو تیم خود را اضافه کنید
            </p>
        </div>
    );
}
