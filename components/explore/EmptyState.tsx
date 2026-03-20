// components/explore/EmptyState.tsx
import { SearchX } from 'lucide-react';

export default function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4">
            <SearchX className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">نتیجه‌ای یافت نشد</h3>
            <p className="text-gray-500 text-center">
                متاسفانه سالنی با این فیلترها پیدا نشد. لطفا فیلترهای دیگری را امتحان کنید.
            </p>
        </div>
    );
}
