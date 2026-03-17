// store/notifications.ts
import { create } from "zustand"
import type { Notification } from "@/types/notification"

interface NotificationsState {
    unreadCount: number
    isOpen: boolean
    newNotifications: Notification[]
    setUnreadCount: (count: number) => void
    incrementUnread: () => void
    resetUnread: () => void
    addNotification: (notification: Notification) => void
    clearNewNotifications: () => void
    open: () => void
    close: () => void
    toggle: () => void
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
    unreadCount: 0,
    isOpen: false,
    newNotifications: [],

    setUnreadCount: (count) => set({ unreadCount: count }),
    incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
    resetUnread: () => set({ unreadCount: 0 }),

    addNotification: (notification) =>
        set((s) => ({
            newNotifications: [notification, ...s.newNotifications],
        })),
    clearNewNotifications: () => set({ newNotifications: [] }),

    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    toggle: () => set((s) => ({ isOpen: !s.isOpen })),
}))
