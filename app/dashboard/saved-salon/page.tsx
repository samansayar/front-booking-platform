"use client"
import SavedSalonsList from "@/components/saved-salon/SavedSalonsList";
import { Breadcrumb, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbLink, BreadcrumbItem, BreadcrumbList } from "@/components/ui/breadcrumb";

export default function SavedSalonsPage() {
    return (
        <div className="p-4 text-sm">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>ذخیره سالن ها</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div className="space-y-1 mt-6">
                <h1 className="text-xl font-semibold text-foreground">
                    ذخیره سالن ها
                </h1>
                <p className="text-sm text-muted-foreground">
                    سالن هایی که برای بعدا ذخیره کردید.
                </p>
            </div>

            <SavedSalonsList />
        </div>
    )
}
