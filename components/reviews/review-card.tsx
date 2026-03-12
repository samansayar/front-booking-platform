// features/reviews/components/review-card.tsx

"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { faIR } from "date-fns/locale";
import { Star, MoreVertical, Pencil, Trash2, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Review } from "@/lib/types";
import { useReviewsStore } from "@/lib/store/reviews-store";

interface ReviewCardProps {
    review: Review;
    /** شناسه کاربر لاگین‌شده فعلی */
    currentUserId?: string;
    /** آیا ویورر ادمین است؟ */
    isAdmin?: boolean;
}

export function ReviewCard({
    review,
    currentUserId,
    isAdmin = false,
}: ReviewCardProps) {
    const openDeleteDialog = useReviewsStore((s) => s.openDeleteDialog);
    const openEditModal = useReviewsStore((s) => s.openEditModal);
    const [menuOpen, setMenuOpen] = useState(false);

    // آیا کاربر مجاز به ویرایش/حذف این نظر است؟
    const canEdit = !isAdmin || review.userId === currentUserId;
    const canDelete = !isAdmin || review.userId === currentUserId;

    const timeAgo = formatDistanceToNow(review.createdAt, {
        addSuffix: true,
        locale: faIR,
    });

    return (
        <Card className="group transition-shadow hover:shadow-md">
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    {/* آواتار کاربر */}
                    <Avatar className="h-10 w-10 shrink-0 ring-2 ring-background">
                        <AvatarImage
                            src={review.user?.avatar}
                            alt={review.user?.mobile ?? "کاربر"}
                        />
                        <AvatarFallback className="bg-primary/10 text-primary">
                            {review.user?.mobile ? (
                                review.user.mobile.charAt(0).toUpperCase()
                            ) : (
                                <User className="h-4 w-4" />
                            )}
                        </AvatarFallback>
                    </Avatar>

                    {/* محتوای نظر */}
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                            {/* اطلاعات کاربر */}
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-foreground">
                                    {review.user?.mobile ?? "کاربر ناشناس"}
                                </p>
                                <p className="text-xs text-muted-foreground">{timeAgo}</p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {/* ستاره‌ها */}
                                <StarRating rating={review.rate} />

                                {/* منوی عملیات */}
                            </div>
                        </div>

                        {/* متن نظر */}
                        <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">
                            {review.comment}
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// ─── Sub-component: Star Rating ───────────────────────────────
function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-0.5" aria-label={`امتیاز: ${rating} از ۵`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    className={cn(
                        "h-3.5 w-3.5",
                        i < rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-transparent text-muted-foreground/30",
                    )}
                />
            ))}
        </div>
    );
}
