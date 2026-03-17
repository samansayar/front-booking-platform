// components/notifications/NotificationsSheet.tsx
"use client"

import Link from "next/link"
import { Loader2 } from "lucide-react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { useNotificationsQuery } from "@/lib/queries/notifications"
import { NotificationItem } from "./NotificationItem"
import { useNotificationsStore } from "@/lib/store/notifications.store"

export function NotificationsSheet() {
    const { isOpen, close, resetUnread, newNotifications, clearNewNotifications } = useNotificationsStore()
    const { data, isLoading } = useNotificationsQuery()

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            resetUnread()
            close()
        } else {
            resetUnread()
            clearNewNotifications()
        }
    }

    const allNotifications = [
        ...newNotifications,
        ...(data?.data || [])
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
                        {allNotifications.length > 0 && (
                            <span className="mr-1.5 text-xs font-normal text-muted-foreground">
                                ({allNotifications.length})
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
                </SheetHeader><div className="flex-1 overflow-y-auto">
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

                    {allNotifications.map((n) => (
                        <NotificationItem
                            key={n.id}
                            notification={n}
                            onClose={close}
                        />
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    )
}
