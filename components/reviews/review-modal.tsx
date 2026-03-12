// features/reviews/components/review-modal.tsx
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { StarRatingInput } from "./star-rating-input";
import { StarRating } from "./star-rating";
import { useReviewsModal, useReviewsStore } from "@/lib/store/reviews-store";
import { useMySalonsQuery } from "@/lib/queries/salons";
import { useCreateReviewMutation, useUpdateReviewMutation } from "@/lib/queries/reviews";


// ─── Schema ───────────────────────────────────────────────────────────────────

const reviewSchema = z.object({
    salonId: z.string().min(1, "انتخاب سالن الزامی است"),
    rating: z.number().min(1, "امتیاز الزامی است").max(5),
    comment: z.string().min(10, "نظر باید حداقل ۱۰ کاراکتر باشد"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

// ─── Component ────────────────────────────────────────────────────────────────

export function ReviewModal() {
    const { isOpen, mode, review } = useReviewsModal();
    const closeModal = useReviewsStore((s) => s.closeModal);

    const { data: salons = [] } = useMySalonsQuery();
    const { mutate: createReview, isPending: isCreating } =
        useCreateReviewMutation();
    const { mutate: updateReview, isPending: isUpdating } =
        useUpdateReviewMutation();

    const isView = mode === "view";
    const isEdit = mode === "edit";
    const isLoading = isCreating || isUpdating;

    const form = useForm<ReviewFormValues>({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            salonId: "",
            rating: 0,
            comment: "",
        },
    });

    // پر کردن فرم هنگام ویرایش
    useEffect(() => {
        if (review && (isEdit || isView)) {
            form.reset({
                salonId: review.salonId,
                rating: review.rating,
                comment: review.comment,
            });
        } else {
            form.reset({ salonId: "", rating: 0, comment: "" });
        }
    }, [review, isEdit, isView, form]);

    const onSubmit = (values: ReviewFormValues) => {
        if (isEdit && review) {
            updateReview(
                {
                    id: review.id,
                    payload: { rating: values.rating, comment: values.comment },
                },
                { onSuccess: closeModal }
            );
        } else {
            createReview(values, { onSuccess: closeModal });
        }
    };

    const title = {
        create: "ثبت نظر جدید",
        edit: "ویرایش نظر",
        view: "مشاهده نظر",
    }[mode];

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
            <DialogContent className="sm:max-w-lg" dir="rtl">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {isView && review && (
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-muted-foreground">
                                {review.userName}
                            </span>
                            <Badge variant="secondary">{review.salonName}</Badge>
                        </div>
                    )}
                </DialogHeader>

                <Separator />

                {/* View Mode */}
                {isView && review ? (
                    <div className="space-y-4 py-2">
                        <div className="flex items-center gap-3">
                            <StarRating value={review.rating} size="lg" showValue />
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground bg-muted/50 rounded-lg p-4">
                            {review.comment}
                        </p>
                        <div className="text-xs text-muted-foreground">
                            ثبت شده در:{" "}
                            {new Date(review.createdAt).toLocaleDateString("fa-IR", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </div>
                    </div>
                ) : (
                    /* Create / Edit Mode */
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="space-y-4 py-2"
                        >
                            {/* Salon Select - فقط در create */}
                            {!isEdit && (
                                <FormField
                                    control={form.control}
                                    name="salonId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>سالن</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                value={field.value}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="انتخاب سالن..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {salons.map((salon) => (
                                                        <SelectItem key={salon.id} value={salon.id}>
                                                            {salon.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}

                            {/* Rating */}
                            <FormField
                                control={form.control}
                                name="rating"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>امتیاز</FormLabel>
                                        <FormControl>
                                            <StarRatingInput
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Comment */}
                            <FormField
                                control={form.control}
                                name="comment"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>متن نظر</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="نظر خود را بنویسید..."
                                                rows={4}
                                                className="resize-none"
                                                dir="rtl"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter className="gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={closeModal}
                                    disabled={isLoading}
                                >
                                    انصراف
                                </Button>
                                <Button type="submit" disabled={isLoading}>
                                    {isLoading ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ثبت نظر"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                )}

                {isView && (
                    <DialogFooter>
                        <Button variant="outline" onClick={closeModal}>
                            بستن
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
