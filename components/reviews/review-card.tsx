"use client";
import { formatDistanceToNow } from "date-fns";
import { faIR } from "date-fns/locale";
import { Star, User, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import Link from "next/link";

interface ReviewCardProps {
    review: any;
    currentUserId?: string;
    isAdmin?: boolean;
}

const COMMENT_LIMIT = 120;

export function ReviewCard({ review }: ReviewCardProps) {
    const [expanded, setExpanded] = useState(false);

    const timeAgo = formatDistanceToNow(review.createdAt, {
        addSuffix: true,
        locale: faIR,
    });

    const comment = review.comment ?? "";
    const isLong = comment.length > COMMENT_LIMIT;
    const displayedComment =
        isLong && !expanded ? comment.slice(0, COMMENT_LIMIT) + "…" : comment;

    return (
        <Card className="group transition-shadow hover:shadow-md">
            <CardContent className="p-4">
                {/* ردیف اول: آواتار + اطلاعات کاربر + ستاره */}
                <div className="flex items-start gap-3">
                    <Avatar className="h-9 w-9 shrink-0 ring-2 ring-background">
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

                    <div className="min-w-0 flex-1">
                        {/* نام + زمان در یک ردیف، ستاره زیرشون */}
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {review.user?.mobile ?? "کاربر ناشناس"}
                            </p>
                            <div className="flex flex-col justify-start items-end">
                                <p className="text-xs text-muted-foreground">{timeAgo}</p>
                                {review.salon && review.salon.username && (
                                    <div>
                                        <Link className="text-muted-foreground hover:text-blue-500 underline text-xs py-2" href={`/${review.salon?.username}`}>{review.salon?.name}</Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        <StarRating rating={review.rate} />
                    </div>
                </div>

                {/* متن نظر جدا از ردیف آواتار */}
                {comment && (
                    <div className="mt-3">
                        <p className="text-sm leading-relaxed text-secondary-foreground break-words">
                            {displayedComment}
                        </p>
                        {isLong && (
                            <button
                                onClick={() => setExpanded((v) => !v)}
                                className="mt-1 flex items-center gap-0.5 text-xs text-primary hover:underline"
                            >
                                {expanded ? (
                                    <>
                                        کمتر <ChevronUp className="h-3 w-3" />
                                    </>
                                ) : (
                                    <>
                                        بیشتر <ChevronDown className="h-3 w-3" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function StarRating({ rating }: { rating: number }) {
    return (
        <div
            className="mt-1 flex items-center gap-0.5"
            aria-label={`امتیاز: ${rating} از ۵`}
        >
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
