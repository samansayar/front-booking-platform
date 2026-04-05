// app/dashboard/salons/staff/page.tsx
"use client";

import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useMyInvitationsBySalonIdQuery, useSalonStaffQuery } from "@/lib/queries/staff";
import { StaffList } from "@/components/staff/staff-list";
import { InvitationsList } from "@/components/staff/invitations-list";
import { InviteStaffDialog } from "@/components/staff/invite-staff-dialog";
import { Breadcrumb, BreadcrumbSeparator, BreadcrumbLink, BreadcrumbItem, BreadcrumbList } from "@/components/ui/breadcrumb";

export default function StaffManagementPage() {
    const params = useParams<{ id: string }>();
    const id = params?.id;

    const { data: staff, isLoading } = useSalonStaffQuery(id!);
    const { data: staffInvitations, isLoading: isLoadingInvitationsBySalonId } = useMyInvitationsBySalonIdQuery(id!);


    if (!id) {
        return (
            <div className="container py-8">
                <p className="text-center text-muted-foreground">لطفا یک سالن انتخاب کنید</p>
            </div>
        );
    }

    if (isLoading || isLoadingInvitationsBySalonId) {
        return (
            <div className="container py-8 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    const activeStaff = staff?.filter((s) => s.status === "ACCEPTED") || [];
    const pendingInvitations =
        staffInvitations?.map((s: any) => ({
            id: s.id,
            salonId: s.salonId,
            mobile: s.phoneNumber || "",
            title: s.title || s.role,
            status: "PENDING",
            permissions: s.permissions || [],
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
        })) || [];

    return (
        <div className="container p-6 max-w-4xl">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href={`/dashboard/salons/${id}`}>سالن ها</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href={`/dashboard/salons/${id}`}>سالن من</BreadcrumbLink>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">مدیریت پرسنل</h1>
                <InviteStaffDialog salonId={id} />
            </div>

            <Tabs defaultValue="staff">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="staff">پرسنل فعال ({activeStaff.length})</TabsTrigger>
                    <TabsTrigger value="invitations">
                        دعوت‌نامه‌ها ({staffInvitations?.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="staff" className="mt-6">
                    <StaffList staff={activeStaff} />
                </TabsContent>

                <TabsContent value="invitations" className="mt-6">
                    <InvitationsList invitations={pendingInvitations} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
