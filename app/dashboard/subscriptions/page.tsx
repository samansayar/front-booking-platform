// app/(admin)/subscriptions/page.tsx

"use client";

import { useEffect } from "react";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { useSubscriptionsStore } from "@/lib/store/subscription";
import { getSalonSubscriptions } from "@/lib/queries/subscriptions";
import { SubscriptionsHeader } from "@/components/subscriptions/header";
import { SubscriptionsFilters } from "@/components/subscriptions/filters";
import { SubscriptionsTable } from "@/components/subscriptions/table";
import CreateSubscriptionModal from "@/components/subscriptions/create-subscription-modal";



export default function SubscriptionsPage() {
    const subscriptions = useSubscriptionsStore((s) => s.subscriptions);
    const filters = useSubscriptionsStore((s) => s.filters);
    const setSubscriptions = useSubscriptionsStore((s) => s.setSubscriptions);
    const editingSubscription = useSubscriptionsStore((s) => s.editingSubscription);
    const deletingSubscription = useSubscriptionsStore((s) => s.deletingSubscription);
    const closeEditModal = useSubscriptionsStore((s) => s.closeEditModal);
    const closeDeleteDialog = useSubscriptionsStore((s) => s.closeDeleteDialog);

    useEffect(() => {
        getSalonSubscriptions("cmm3we4wi0007axkrij8piups").then(setSubscriptions);
    }, [setSubscriptions]);

    const filtered = subscriptions.filter((s) => {
        const matchSearch =
            !filters.search ||
            s.salon?.name?.toLowerCase().includes(filters.search.toLowerCase());
        const matchStatus = filters.status === "all" || s.status === filters.status;
        const matchPlan = filters.plan === "all" || s.plan?.name === filters.plan;
        return matchSearch && matchStatus && matchPlan;
    });

    return (
        <div className="p-6 space-y-6" dir="rtl">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>اشتراک</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <SubscriptionsHeader />
            <SubscriptionsFilters />

            <Card>
                <CardContent className="p-0">
                    <SubscriptionsTable subscriptions={filtered} isLoading={false} />
                </CardContent>
            </Card>

            {/* <CreateSubscriptionModal />
            <EditSubscriptionModal
                subscription={editingSubscription}
                open={!!editingSubscription}
                onClose={closeEditModal}
            />
            <DeleteSubscriptionDialog
                subscription={deletingSubscription}
                open={!!deletingSubscription}
                onClose={closeDeleteDialog}
            /> */}
        </div>
    );
}
