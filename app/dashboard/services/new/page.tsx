"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceForm } from "@/components/service/service-form";
import { useSalonQuery } from "@/lib/queries/salons";

export default function NewServicePage() {
  const searchParams = useSearchParams();
  const salonId = searchParams.get("s");

  const { data: salon, isLoading: salonLoading } = useSalonQuery(salonId ?? undefined);

  if (!salonId) {
    return (
      <div className="p-6">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/services">خدمات من</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>ایجاد سرویس</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Alert variant="destructive">
          <AlertTitle>سالن انتخاب نشده</AlertTitle>
          <AlertDescription>
            برای ایجاد سرویس، ابتدا یک سالن انتخاب کنید. از صفحه سالن مورد نظر روی «ایجاد سرویس» کلیک کنید.
            <br />
            <Link
              href="/dashboard/salons"
              className="mt-2 inline-block font-medium underline underline-offset-4"
            >
              مشاهده سالن‌های من
            </Link>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (salonLoading) {
    return (
      <div className="p-6">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/services">خدمات من</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>ایجاد سرویس</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (!salon) {
    return (
      <div className="p-6">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/services">خدمات من</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>ایجاد سرویس</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Alert variant="destructive">
          <AlertTitle>سالن پیدا نشد</AlertTitle>
          <AlertDescription>
            سالن مورد نظر یافت نشد یا به آن دسترسی ندارید.
            <Link
              href="/dashboard/salons"
              className="mr-2 font-medium underline underline-offset-4"
            >
              بازگشت به سالن‌ها
            </Link>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard/services">خدمات من</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/dashboard/salons/${salon.id}`}>
              {salon.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>ایجاد سرویس</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <ServiceForm
        salonId={salonId}
        salonName={salon.name}
        cancelHref={`/dashboard/salons/${salon.id}`}
        successRedirectPath={`/dashboard/salons/${salon.id}`}
      />
    </div>
  );
}
