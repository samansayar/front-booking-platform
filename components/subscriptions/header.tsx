// features/subscriptions/components/subscriptions-header.tsx

import { Plus, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscriptionsStore } from "@/lib/store/subscription";

export function SubscriptionsHeader() {
    const openCreateModal = useSubscriptionsStore((s) => s.openCreateModal);

    return (
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <CreditCard className="h-6 w-6 text-primary" />
                    <h1 className="text-2xl font-bold tracking-tight">
                        مدیریت اشتراک‌ها
                    </h1>
                </div>
                <p className="text-sm text-muted-foreground">
                    مشاهده و مدیریت اشتراک‌های فعال و غیرفعال سالن‌ها
                </p>
            </div>

            <Button onClick={openCreateModal} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                اشتراک جدید
            </Button>
        </div>
    );
}
