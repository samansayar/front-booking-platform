"use client";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";

import { useMeQuery } from "@/lib/queries/me";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import { ProfileAvatarUploader } from "@/components/profile/profile-avatar-uploader";
import { ProfileForm } from "@/components/profile/profile-form";
import { useState } from "react";

export default function ProfilePage() {
    const { data: user, isLoading } = useMeQuery();
    const [uploading, setUploading] = useState(false)

    return (
        <div className="p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">
                            داشبورد
                        </BreadcrumbLink>
                    </BreadcrumbItem>

                    <BreadcrumbSeparator />

                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            پروفایل من
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>پروفایل من</CardTitle>
                    <CardDescription>
                        مدیریت اطلاعات حساب کاربری
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {isLoading ? (
                        <ProfileSkeleton />
                    ) : (
                        <>
                            <ProfileAvatarUploader
                                user={user}
                                onUploading={setUploading}
                            />
                            <ProfileForm user={user} disabled={uploading} />
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
