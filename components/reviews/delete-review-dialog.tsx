// features/reviews/components/delete-review-dialog.tsx

"use client";

import { Loader2, AlertTriangle } from "lucide-react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useReviewsStore } from "@/lib/store/reviews-store";
import { useDeleteReviewMutation } from "@/lib/queries/reviews";


interface DeleteReviewDialogProps {
    salonId: string;
}

export function DeleteReviewDialog({ salonId }: DeleteReviewDialogProps) {
    const isDeleteDialogOpen = useReviewsStore((s) => s.isDeleteDialogOpen);
    const selectedReview = useReviewsStore((s) => s.selectedReview);
    const closeDeleteDialog = useReviewsStore((s) => s.closeDeleteDialog);

    const deleteMutation = useDeleteReviewMutation(salonId);

    async function handleDelete() {
        if (!selectedReview) return;
        try {
            await deleteMutation.mutateAsync(selectedReview.id);
            toast.success("نظر با موفقیت حذف شد");
            closeDeleteDialog();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "خطا در حذف نظر",
            );
        }
    }

    return (
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={(open) => !open && closeDeleteDialog()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-destructive/10">
                            <AlertTriangle className="h-5 w-5 text-destructive" />
                        </div>
                        <AlertDialogTitle>حذف نظر</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="text-sm text-muted-foreground">
                        آیا از حذف این نظر اطمینان دارید؟ این عملیات قابل بازگشت نیست.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="gap-2">
                    <AlertDialogCancel disabled={deleteMutation.isPending}>
                        انصراف
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="gap-2 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {deleteMutation.isPending && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        حذف نظر
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
