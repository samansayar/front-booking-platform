// components/notifications/NotificationsDropdown.tsx
"use client"

import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NotificationsSheet } from "./NotificationSheet"
import { useNotificationsStore } from "@/lib/store/notifications.store"
import { useUnreadCountQuery } from "@/lib/queries/notifications"
import { Skeleton } from "../ui/skeleton"

export function NotificationsDropdown() {
    const { toggle, unreadCount } = useNotificationsStore()
    const { data: unreadCountApi, isLoading: isLoadingUnread } = useUnreadCountQuery()

    return (
        <>
            {isLoadingUnread ? (
                <>
                    <Skeleton className="size-9" />
                </>
            ) : (
                <Button
                    variant="outline"
                    size="icon"
                    onClick={toggle}
                    className="relative"
                    aria-label="باز کردن اعلان‌ها"
                >
                    <Bell className="w-5 h-5" />

                    {unreadCount + unreadCountApi?.count > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-secondary leading-none">
                            {unreadCount + unreadCountApi?.count > 99 ? "۹۹+" : unreadCount + unreadCountApi.count}
                        </span>
                    )}
                </Button >
            )
            }

            <NotificationsSheet />
        </>
    )
}
