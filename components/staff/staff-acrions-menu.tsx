// app/dashboard/salons/staff/components/staff-actions-menu.tsx
"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
    MoreVertical,
    Shield,
    PowerOff,
    Power,
    Trash2,
    Loader2,
} from "lucide-react";
import { Staff } from "@/lib/api/staff.api";
import { cn } from "@/lib/utils";

interface StaffActionsMenuProps {
    staff: Staff;
    onChangeRole: () => void;
    onToggleStatus: () => void;
    onRemove: () => void;
    isStatusLoading?: boolean;
}

export function StaffActionsMenu({
    staff,
    onChangeRole,
    onToggleStatus,
    onRemove,
    isStatusLoading,
}: StaffActionsMenuProps) {
    const isActive = staff.status === "ACCEPTED";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                >
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">منو</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-44 text-sm">
                {/* تغییر نقش */}
                <DropdownMenuItem
                    onClick={onChangeRole}
                    className="gap-2 text-xs cursor-pointer"
                >
                    <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                    تغییر نقش به{" "}
                    {staff.role === "MANAGER" ? "پرسنل" : "مدیر"}
                </DropdownMenuItem>

                {/* تغییر وضعیت */}
                <DropdownMenuItem
                    onClick={onToggleStatus}
                    disabled={isStatusLoading}
                    className="gap-2 text-xs cursor-pointer"
                >
                    {isStatusLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                    ) : isActive ? (
                        <PowerOff className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                        <Power className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                    {isActive ? "غیرفعال کردن" : "فعال کردن"}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* حذف */}
                <DropdownMenuItem
                    onClick={onRemove}
                    className={cn(
                        "gap-2 text-xs cursor-pointer",
                        "text-destructive focus:text-destructive",
                        "focus:bg-destructive/10"
                    )}
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    حذف از سالن
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
