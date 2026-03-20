// components/salon/location/LocationCoordsBadge.tsx
import { MapPin } from "lucide-react";

type LocationCoordsBadgeProps = {
    lat: number;
    lng: number;
};

export function LocationCoordsBadge({ lat, lng }: LocationCoordsBadgeProps) {
    return (
        <div
            dir="ltr"
            className="flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 dark:border-indigo-900/40 dark:bg-indigo-950/30"
        >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span className="font-mono text-xs text-indigo-700 dark:text-indigo-300">
                {lat.toFixed(6)}, {lng.toFixed(6)}
            </span>
        </div>
    );
}
