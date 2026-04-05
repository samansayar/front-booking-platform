// app/dashboard/salons/staff/components/staff-avatar.tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface StaffAvatarProps {
    name: string;
    avatar?: string;
    isActive: boolean;
    size?: "sm" | "md";
}

export function StaffAvatar({ name, avatar, isActive, size = "md" }: StaffAvatarProps) {
    const initials = name?.split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("") || "S";

    return (
        <div className="relative shrink-0">
            <Avatar
                className={cn(
                    "ring-1 ring-border/50",
                    size === "md" ? "h-10 w-10" : "h-8 w-8"
                )}
            >
                <AvatarImage src={avatar} alt={name} />
                <AvatarFallback
                    className={cn(
                        "font-medium bg-muted text-muted-foreground",
                        size === "md" ? "text-sm" : "text-xs"
                    )}
                >
                    {initials}
                </AvatarFallback>
            </Avatar>

            {/* نقطه وضعیت */}
            <span
                className={cn(
                    "absolute -bottom-0.5 -right-0.5",
                    "h-2.5 w-2.5 rounded-full border-2 border-background",
                    isActive ? "bg-emerald-500" : "bg-zinc-400"
                )}
            />
        </div>
    );
}
