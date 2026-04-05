// components/notifications/NotificationItem.tsx
"use client"

import { formatDistanceToNow } from "date-fns"
import { faIR } from "date-fns/locale"
import { CalendarCheck, CalendarX, Bell, UserPlus } from "lucide-react"
import { Notification, useReadNotificationMutation } from "@/lib/queries/notifications"
import { StaffInvitationCard } from "../staff-invitation/StaffInvitationCard"

interface NotificationItemProps {
    notification: Notification
    onClose?: () => void
}

function getNotificationIcon(notification: Notification) {
    if (notification.type === "INVITATION_RECEIVED") {
        return <UserPlus className="w-4 h-4 text-primary shrink-0 mt-0.5" />
    }
    if (notification.title.includes("رزرو جدید")) {
        return <CalendarCheck className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
    }
    if (notification.title.includes("لغو")) {
        return <CalendarX className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
    }
    return <Bell className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
}

function formatDate(dateStr: string) {
    try {
        return formatDistanceToNow(new Date(dateStr), {
            addSuffix: true,
            locale: faIR,
        })
    } catch {
        return ""
    }
}

export function NotificationItem({ notification, onClose }: NotificationItemProps) {
    const readMutation = useReadNotificationMutation()

    const isStaffInvitation = notification.type === 'INVITATION_RECEIVED'
    const handleClick = () => {
        // برای دعوت‌نامه‌ها کلیک کل کارت کاری نمی‌کند
        // اکشن‌ها توسط دکمه‌های داخل StaffInvitationCard مدیریت می‌شوند
        if (isStaffInvitation) return
        console.log(notification)
        if (!notification.isRead) {
            readMutation.mutate(notification.id)
        }
        onClose?.()
    }

    return (
        <div
            onClick={handleClick}
            className={`
                flex gap-3 px-4 py-3 border-b transition-colors
                ${!isStaffInvitation ? "cursor-pointer hover:bg-muted/60" : "cursor-default"}
                ${!notification.isRead ? "bg-muted/30" : "bg-background"}
            `}
        >
            {/* آیکون */}
            <div className="pt-0.5">
                {getNotificationIcon(notification)}
            </div>

            {/* محتوا */}
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium leading-snug">
                        {notification.title}
                    </span>

                    {/* نقطه خوانده نشده */}
                    {!notification.isRead && (
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                    )}
                </div>

                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {notification.body || notification.message}
                </p>

                <span className="text-[10px] text-muted-foreground/70 mt-1.5 block">
                    {formatDate(notification.createdAt)}
                </span>

                {/* کارت دعوت‌نامه - فقط برای نوع STAFF_INVITATION */}
                {isStaffInvitation && !notification.isRead && (
                    <StaffInvitationCard
                        invitationId={notification?.referenceId}
                        salonName={"سالن نامشخص"}
                        onClose={onClose}
                    />
                )}
            </div>
        </div>
    )
}
