import { fetchApi } from "@/lib/api"

export function urlBase64ToUint8Array(base64String: string) {

    const padding = '='.repeat((4 - base64String.length % 4) % 4)

    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)

    return Uint8Array.from([...rawData].map((char) =>
      char.charCodeAt(0)
    ))
  }

  export async function requestNotificationPermission() {

    const permission = await Notification.requestPermission()

    if (permission !== "granted") {
      throw new Error("Notification permission denied")
    }

    return true
  }

  export async function subscribeUser() {

    const registration = await navigator.serviceWorker.ready

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!

    const convertedKey = urlBase64ToUint8Array(vapidPublicKey)

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedKey
    })

    return subscription
  }

export async function sendSubscriptionToServer(
  subscription: PushSubscription,
  token?: string | null
) {

    const response = await fetchApi("/api/v1/push/subscribe", {
      method: "POST",
      body: JSON.stringify(subscription),
      headers: {
        "Content-Type": "application/json"
      },
      token
    })

    if (!response.ok) {
      throw new Error("Failed to save push subscription")
    }

  }

  export async function enablePushNotifications(token?: string | null) {

    await requestNotificationPermission()

    const subscription = await subscribeUser()

    await sendSubscriptionToServer(subscription, token)

    return subscription

  }
