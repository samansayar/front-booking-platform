"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SalonForm } from "@/components/salon/salon-form";
import { useSalonQuery } from "@/lib/queries/salons";
import { useSalonWizardStore } from "@/lib/store/salon-wizard-store";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditSalonPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const hydrate = useSalonWizardStore((s) => s.hydrate);
  const [formReady, setFormReady] = useState(false);

  const { data: salon, isLoading, isError } = useSalonQuery(id);

  useEffect(() => {
    if (salon) {
      hydrate(salon);
      setFormReady(true);
    }
  }, [salon, hydrate]);

  return (
    <div className="p-6">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard/salons">سالن‌های من</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>ویرایش سالن</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : isError || !salon ? (
        <Alert variant="destructive">
          <AlertTitle>سالن پیدا نشد</AlertTitle>
          <AlertDescription>
            امکان دریافت اطلاعات سالن وجود ندارد. ممکن است سالن حذف شده باشد یا به آن دسترسی
            نداشته باشید.
          </AlertDescription>
        </Alert>
      ) : !formReady ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <SalonForm
          mode="edit"
          editContext={{
            salonId: salon.id,
            profileImageUrl: salon.profileImageUrl,
            bannerImageUrl: salon.bannerImageUrl,
          }}
          cancelHref={`/dashboard/salons/${id}`}
          successRedirectPath={`/dashboard/salons/${id}`}
        />
      )}
    </div>
  );
}
