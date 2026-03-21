import { Bookmark } from "lucide-react"

export default function SavedSalonsEmpty() {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Bookmark className="h-6 w-6 text-muted-foreground" />
            </div>

            <div className="space-y-1">
                <h3 className="text-lg font-medium text-foreground">
                    هنوز سالنی ذخیره نکرده‌اید.
                </h3>

                <p className="text-sm text-muted-foreground">
                    وقتی سالن‌ها را ذخیره کنید، در اینجا نمایش داده می‌شوند.
                </p>
            </div>
        </div>
    )
}
