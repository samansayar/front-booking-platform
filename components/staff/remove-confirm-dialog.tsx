// app/dashboard/salons/staff/components/remove-confirm-dialog.tsx
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";

interface RemoveConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    staffName: string;
    onConfirm: () => void;
    isLoading: boolean;
}

export function RemoveConfirmDialog({
    open,
    onOpenChange,
    staffName,
    onConfirm,
    isLoading,
}: RemoveConfirmDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-[320px] gap-4">
                <AlertDialogHeader className="gap-1">
                    <AlertDialogTitle className="text-base">
                        حذف پرسنل
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-xs leading-relaxed">
                        <span className="font-medium text-foreground">
                            {staffName}
                        </span>{" "}
                        از لیست پرسنل حذف می‌شود. این عملیات قابل بازگشت نیست.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="flex-row gap-2 sm:flex-row">
                    <AlertDialogCancel
                        className="flex-1 h-9 text-xs mt-0"
                        disabled={isLoading}
                    >
                        انصراف
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="flex-1 h-9 text-xs bg-destructive hover:bg-destructive/90 gap-1.5"
                    >
                        {isLoading
                            ? <Loader2 className="h-3 w-3 animate-spin" />
                            : null
                        }
                        {isLoading ? "در حال حذف..." : "حذف"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
