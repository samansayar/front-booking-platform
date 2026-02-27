"use client";

import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useMySalonsQuery } from "@/lib/queries/salons";

export default function ServicesPage() {
  const { data: salons, isLoading, isError } = useMySalonsQuery();

  return (
    <div className="p-6">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>خدمات من</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Card>
        <CardHeader>
          <CardTitle>خدمات من</CardTitle>
          <CardDescription>
            سالن‌های خود را انتخاب کنید و سرویس جدید اضافه کنید یا برای مدیریت خدمات به صفحه سالن بروید.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 rounded-lg" />
              <Skeleton className="h-16 rounded-lg" />
              <Skeleton className="h-16 rounded-lg" />
            </div>
          ) : isError ? (
            <Alert variant="destructive">
              <AlertTitle>خطا در دریافت سالن‌ها</AlertTitle>
              <AlertDescription>امکان دریافت لیست سالن‌ها وجود ندارد.</AlertDescription>
            </Alert>
          ) : !salons || salons.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                هنوز سالنی ثبت نکرده‌اید. ابتدا یک سالن ایجاد کنید.
              </p>
              <Button asChild className="mt-4">
                <Link href="/dashboard/salons/new">ایجاد سالن</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" dir="rtl">
              {salons.map((salon) => (
                <Card key={salon.id}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-base">{salon.name}</CardTitle>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/services/new?s=${salon.id}`}>
                        ایجاد سرویس +
                      </Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {salon.city ?? "شهر نامشخص"}
                      {salon.address ? `، ${salon.address}` : ""}
                    </p>
                    <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
                      <Link href={`/dashboard/salons/${salon.id}`}>
                        مشاهده جزئیات و خدمات
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
