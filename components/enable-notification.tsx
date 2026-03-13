"use client"

import { enablePushNotifications } from "@/lib/push-notification"
import { Button } from "./ui/button"

export default function EnableNotification() {

  const handleEnable = async () => {
    try {

      await enablePushNotifications()

      alert("نوتیفیکیشن فعال شد")

    } catch (err) {

      console.error(err)

    }
  }

  return (
    <Button onClick={handleEnable}>
      فعالسازی نوتیفیکیشن
    </Button>
  )
}
