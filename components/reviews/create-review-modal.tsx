// features/reviews/components/create-review-modal.tsx

"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Star, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useReviewsStore } from "@/lib/store/reviews-store";
import { useCreateReviewMutation, useUpdateReviewMutation } from "@/lib/queries/reviews";


const reviewSchema = z.object({
    rate: z.number().min(1, "امتیاز الزامی است").max(5),
    comment: z
        .string()
        .min(10, "نظر باید حداقل ۱۰ کاراکتر باشد")
        .max(500, "نظر نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface CreateReviewModalProps {
    salonId: string;
}

export function CreateReviewModal({ salonId }: CreateReviewModalProps) {
    const isCreateModalOpen = useReviewsStore((s) => s.isCreateModalOpen);
    const isEditModalOpen = useReviewsStore((s) => s.isEditModalOpen);
    const selectedReview = useReviewsStore((s) => s.selectedReview);
    const closeCreateModal = useReviewsStore((s) => s.closeCreateModal);
    const closeEditModal = useReviewsStore((s) => s.closeEditModal);

    const isEdit = isEditModalOpen && !!selectedReview;
    const isOpen = isCreateModalOpen || isEditModalOpen;

    const createMutation = useCreateReviewMutation(salonId);
    const updateMutation = useUpdateReviewMutation(salonId);

    const {
        handleSubmit,
        setValue,
        watch,
        reset,
        register,
        formState: { errors },
    } = useForm<ReviewFormValues>({
        resolver: zodResolver(reviewSchema),
        defaultValues: { rate: 0, comment: "" },
    });

    const currentrate = watch("rate");

    // پر کردن فرم در حالت ویرایش
    useEffect(() => {
        if (isEdit && selectedReview) {
            reset({
                rate: selectedReview.rate,
                comment: selectedReview.comment,
            });
        } else {
            reset({ rate: 0, comment: "" });
        }
    }, [isEdit, selectedReview, reset]);

    function handleClose() {
        reset();
        if (isCreateModalOpen) closeCreateModal();
        if (isEditModalOpen) closeEditModal();
    }

    async function onSubmit(values: ReviewFormValues) {
        try {
            if (isEdit && selectedReview) {
                await updateMutation.mutateAsync({
                    reviewId: selectedReview.id,
                    dto: values,
                });
                toast.success("نظر با موفقیت ویرایش شد");
            } else {
                await createMutation.mutateAsync(values);
                toast.success("نظر با موفقیت ثبت شد");
            }
            handleClose();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "خطا در ثبت نظر",
            );
        }
    }

    const isPending = createMutation.isPending || updateMutation.isPending;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "ویرایش نظر" : "افزودن نظر جدید"}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* امتیاز */}
                    <div className="space-y-2">
                        <Label>امتیاز شما</Label>
                        <div className="flex items-center gap-1" role="group">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setValue("rate", i + 1, { shouldValidate: true })}
                                    className="focus-visible:outline-none"
                                    aria-label={`امتیاز ${i + 1}`}
                                >
                                    <Star
                                        className={cn(
                                            "h-7 w-7 transition-colors",
                                            i < currentrate
                                                ? "fill-amber-400 text-amber-400"
                                                : "fill-transparent text-muted-foreground/40 hover:text-amber-300",
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                        {errors.rate && (
                            <p className="text-xs text-destructive">{errors.rate.message}</p>
                        )}
                    </div>

                    {/* متن نظر */}
                    <div className="space-y-2">
                        <Label htmlFor="comment">نظر شما</Label>
                        <Textarea
                            id="comment"
                            placeholder="تجربه خود را بنویسید..."
                            rows={4}
                            className="resize-none"
                            {...register("comment")}
                        />
                        {errors.comment && (
                            <p className="text-xs text-destructive">{errors.comment.message}</p>
                        )}
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isPending}
                        >
                            انصراف
                        </Button>
                        <Button type="submit" disabled={isPending} className="gap-2">
                            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isEdit ? "ذخیره تغییرات" : "ثبت نظر"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
