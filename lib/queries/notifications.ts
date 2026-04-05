import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchApi } from "../api"
import { useAuthStore } from "../store/auth-store"
import { useNotificationsStore } from "../store/notifications.store"


export interface Notification {
  id: string
  title: string
  body: string
  isRead: boolean
  createdAt: string
  type : string
}

async function fetchNotifications(token: string,phone : string) {
  const res = await fetchApi(`/api/v1/notifications?page=1&limit=10&phone=${phone}`, { token })
  if (!res.ok) throw new Error("FETCH_NOTIFICATIONS_FAILED")
  return res.json()
}

async function fetchUnreadCount(token: string) {
  const res = await fetchApi("/api/v1/notifications/unread-count", { token })
  if (!res.ok) throw new Error("FETCH_UNREAD_COUNT_FAILED")
  return res.json()
}

async function readNotification(token: string, id: string) {
  const res = await fetchApi(`/api/v1/notifications/${id}/read`, {
    method: "PATCH",
    token,
  })
  if (!res.ok) throw new Error("READ_NOTIFICATION_FAILED")
  return res.json()
}

export function useNotificationsQuery(phone:string,isOpen : boolean) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ["notifications", token],
    queryFn: () => fetchNotifications(token!,phone),
    enabled: !!token && isOpen,
    staleTime: 20000,
  })
}

export function useUnreadCountQuery() {
  const token = useAuthStore((s) => s.token)
  const setUnread = useNotificationsStore((s) => s.setUnreadCount)

  return useQuery({
    queryKey: ["notifications-unread", token],
    queryFn: () => fetchUnreadCount(token!),
    enabled: !!token,
    staleTime: 20000,
    onSuccess: (data) => {
      setUnread(data.count)
    },
  })
}

export function useReadNotificationMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => readNotification(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      queryClient.invalidateQueries({ queryKey: ["notifications-unread"] })
    },
  })
}
