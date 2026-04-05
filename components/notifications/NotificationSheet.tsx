// src/components/notifications/NotificationsSheet.tsx
"use client"

import Link from "next/link"
import { Loader2 } from "lucide-react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { useNotificationsQuery, useUnreadCountQuery } from "@/lib/queries/notifications"
import { useMyInvitationsQuery } from "@/lib/queries/staff"
import { NotificationItem } from "./NotificationItem"
import { useNotificationsStore } from "@/lib/store/notifications.store"
import { useAuthStore } from "@/lib/store/auth-store"

export function NotificationsSheet() {
    const {
        isOpen,
        close,
        resetUnread,
        newNotifications,
        clearNewNotifications,
    } = useNotificationsStore()
    const user = useAuthStore(u => u.user);
    const { data, isLoading: isLoadingNotifs } = useNotificationsQuery(user?.mobile || "", isOpen)
    const { data: unreadCount, isLoading: isLoadingUnread } = useUnreadCountQuery()

    // prefetch دعوت‌نامه‌ها همزمان با باز شدن sheet
    // تا StaffInvitationCard بدون loading باشد
    const { isLoading: isLoadingInvitations } = useMyInvitationsQuery(isOpen)

    const isLoading = isLoadingNotifs || isLoadingInvitations || isLoadingUnread

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            close()
        } else {
            resetUnread()
            clearNewNotifications()
        }
    }

    const allNotifications = [
        ...newNotifications,
        ...(data?.data || []),
    ]

    return (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
            <SheetContent
                side="left"
                className="w-[360px] sm:w-[420px] p-0 flex flex-col"
            >
                <SheetHeader className="flex flex-row items-center justify-between border-b px-4 py-3 space-y-0 shrink-0">
                    <SheetTitle className="text-sm font-semibold">
                        اعلان‌ها
                        {allNotifications.length > 0 || unreadCount?.count > 0 && (
                            <span className="mr-1.5 text-xs font-normal text-muted-foreground">
                                ({allNotifications.length + unreadCount.count})
                            </span>
                        )}
                    </SheetTitle>

                    <Link
                        href="/dashboard/notifications"
                        onClick={close}
                        className="text-xs text-primary hover:underline"
                    >
                        مشاهده همه
                    </Link>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-muted-foreground">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            در حال بارگذاری...
                        </div>
                    )}

                    {!isLoading && allNotifications.length === 0 && (
                        <div className="flex flex-col items-center justify-center gap-2 py-16">
                            <span className="text-3xl">🔔</span>
                            <p className="text-sm text-muted-foreground">
                                اعلانی وجود ندارد
                            </p>
                        </div>
                    )}

                    {!isLoading &&
                        allNotifications.map((n, _i) => (
                            <NotificationItem
                                key={n.id ?? _i}
                                notification={n}
                                onClose={close}
                            />
                        ))}
                </div>
            </SheetContent>
        </Sheet>
    )
}
