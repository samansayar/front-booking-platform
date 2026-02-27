"use client";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMeQuery } from "@/lib/queries/me";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
    const { data: user, isLoading } = useMeQuery();

    return (
        <div className="p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>پروفایل من</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <Card>
                <CardHeader>
                    <CardTitle>پروفایل من</CardTitle>
                    <CardDescription>
                        اطلاعات شما
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-32" />
                                <Skeleton className="h-4 w-40" />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src="" alt="" />
                                <AvatarFallback className="text-lg">
                                    {user?.name?.slice(0, 2) ?? user?.mobile?.slice(-2) ?? "؟"}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium text-zinc-900 dark:text-zinc-50">
                                    {user?.name ?? "بدون نام"}
                                </p>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                    {user?.mobile ?? "نامشخص"}
                                </p>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                    نقش: {user?.role ?? "کاربر"}
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
