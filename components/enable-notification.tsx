"use client"

import { enablePushNotifications } from "@/lib/push-notification"
import { useAuthStore } from "@/lib/store/auth-store"
import { Bell, BellRing } from "lucide-react"
import { toast } from "sonner"
import { Button } from "./ui/button"

export default function EnableNotification() {
    const token = useAuthStore((state) => state.token)

    const handleEnable = async () => {
        try {
            if (!token) {
                toast.error("ابتدا وارد حساب کاربری شوید")
                return
            }

            await enablePushNotifications(token)

            toast.success("نوتیفیکیشن فعال شد")
        } catch (err) {
            console.error(err)
            toast.error("فعال‌سازی نوتیفیکیشن انجام نشد")
        }
    }

    const handleSendTest = async () => {
        try {
            if (!token) {
                toast.error("ابتدا وارد حساب کاربری شوید")
                return
            }

            await enablePushNotifications(token)

            toast.success("اشتراک پوش با موفقیت ثبت شد")
        } catch (err) {
            console.error(err)
            toast.error("ثبت اشتراک پوش انجام نشد")
        }
    }

    return (
        <div className="flex flex-col gap-2 p-2">
            <Button onClick={handleEnable}>
                <Bell className="size-4" />
                فعالسازی نوتیفیکیشن
            </Button>
            <Button onClick={handleSendTest} variant="outline">
                <BellRing className="size-4" />
                ثبت تست اشتراک پوش
            </Button>
        </div>
    )
}
