// features/reviews/page.tsx  یا  app/(admin)/reviews/page.tsx

"use client";

import { CreateReviewModal } from "@/components/reviews/create-review-modal";
import { DeleteReviewDialog } from "@/components/reviews/delete-review-dialog";
import { ReviewsHeader } from "@/components/reviews/reviews-header";
import { ReviewsList } from "@/components/reviews/reviews-list";
import { SalonFilterTabs } from "@/components/reviews/salon-filter-tabs";
import { useSalonReviewsQuery } from "@/lib/queries/reviews";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { useAuthStore } from "@/lib/store/auth-store";
import { useReviewsStore } from "@/lib/store/reviews-store";
import { useMemo } from "react";


// ─── نوع کاربر (بسته به پروژه) ─────────────────────────────
type UserRole = "admin" | "user";

interface AdminReviewsPageProps {
    /** نقش کاربر فعلی */
    role?: UserRole;
}

export default function AdminReviewsPage({
    role = "admin",
}: AdminReviewsPageProps) {
    const isAdmin = role === "admin";
    const currentUserId = useAuthStore((s) => s.user?.id);

    // ─── Store state ──────────────────────────────────────────
    const filters = useReviewsStore((s) => s.filters);
    const setPage = useReviewsStore((s) => s.setPage);

    // ─── دریافت لیست سالن‌های ادمین ───────────────────────────
    const { data: salonsData, isLoading: salonsLoading } = useMySalonsQuery();

    const salons = useMemo(
        () => salonsData ?? [],
        [salonsData],
    );

    // ─── انتخاب salonId برای query ──────────────────────────────
    // اگر salonId انتخاب نشده، اولین سالن را نمایش می‌دهیم
    const effectiveSalonId = useMemo(() => {
        if (filters.selectedSalonId) return filters.selectedSalonId;
        return salons[0]?.id ?? "";
    }, [filters.selectedSalonId, salons]);

    // ─── دریافت نظرات بر اساس salonId انتخابی ─────────────────
    const {
        data: reviewsData,
        isLoading: reviewsLoading,
        refetch,
        isRefetching,
    } = useSalonReviewsQuery(
        {
            salonId: effectiveSalonId,
            page: filters.page,
            limit: filters.limit,
        },
        { enabled: !!effectiveSalonId },
    );

    const reviews = useMemo(() => reviewsData?.data ?? [], [reviewsData]);
    const meta = reviewsData?.meta;
    return (
        <div className="mx-auto w-full space-y-6 p-6">
            {/* هدر صفحه */}
            <ReviewsHeader
                showAddButton={!isAdmin} // ادمین نظر نمی‌دهد؛ فقط مدیریت می‌کند
                onRefresh={() => refetch()}
                isRefreshing={isRefetching}
            />

            {/* فیلتر سالن (فقط برای ادمین) */}
            {isAdmin && (
                <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                        فیلتر بر اساس سالن
                    </p>
                    <SalonFilterTabs
                        salons={salons}
                        isLoading={salonsLoading}
                    />
                </div>
            )}

            {/* آمار خلاصه */}
            {meta && (
                <p className="text-sm text-muted-foreground">
                    مجموع{" "}
                    <span className="font-semibold text-foreground">{meta.total}</span>{" "}
                    نظر
                </p>
            )}

            {/* لیست نظرات */}
            <ReviewsList
                reviews={reviews}
                isLoading={reviewsLoading || (isAdmin && salonsLoading)}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
            />

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <button
                        disabled={filters.page <= 1}
                        onClick={() => setPage(filters.page - 1)}
                        className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
                    >
                        قبلی
                    </button>
                    <span className="text-sm text-muted-foreground">
                        صفحه {filters.page} از {meta.totalPages}
                    </span>
                    <button
                        disabled={filters.page >= meta.totalPages}
                        onClick={() => setPage(filters.page + 1)}
                        className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
                    >
                        بعدی
                    </button>
                </div>
            )}

            {/* مودال‌ها - همیشه mount شده */}
            {effectiveSalonId && (
                <>
                    <CreateReviewModal salonId={effectiveSalonId} />
                    <DeleteReviewDialog salonId={effectiveSalonId} />
                </>
            )}
        </div>
    );
}
