// components/salon/location/SalonLocationMap.tsx
"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { MapPin, AlertCircle } from "lucide-react";
import { LocationCoordsBadge } from "./LocationCoordsBadge";
import { LocationActions } from "./LocationActions";
import { LocationCoords } from "./location/NeshanMapView";
import "@neshan-maps-platform/mapbox-gl/dist/NeshanMapboxGl.css";
const NeshanMapView = dynamic(() => import("./location/NeshanMapView"), {
    ssr: false,
    loading: () => (
        <div className="flex h-full items-center justify-center bg-zinc-100 dark:bg-zinc-900">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
    ),
});

const DEFAULT_LAT = 35.6892;
const DEFAULT_LNG = 51.389;

type SalonLocationMapProps = {
    lat?: number;
    lng?: number;
    salonName?: string;
    /** اگر true باشه کاربر میتونه لوکیشن انتخاب کنه */
    editable?: boolean;
    onLocationChange?: (coords: LocationCoords) => void;
};

export function SalonLocationMap({
    lat,
    lng,
    salonName,
    editable = false,
    onLocationChange,
}: SalonLocationMapProps) {
    const [pickedCoords, setPickedCoords] = useState<LocationCoords | null>(null);

    const hasCoords =
        typeof lat === "number" &&
        typeof lng === "number" &&
        !isNaN(lat) &&
        !isNaN(lng);

    const activeLat = pickedCoords?.lat ?? (hasCoords ? lat! : DEFAULT_LAT);
    const activeLng = pickedCoords?.lng ?? (hasCoords ? lng! : DEFAULT_LNG);

    const showCoords = pickedCoords ?? (hasCoords ? { lat: lat!, lng: lng! } : null);

    const handleLocationChange = (coords: LocationCoords) => {
        setPickedCoords(coords);
        onLocationChange?.(coords);
    };

    return (
        <div className="space-y-3">

            {/* ── نقشه ── */}
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 shadow-sm dark:border-zinc-800">

                {/* badge وضعیت */}
                <div className="absolute right-3 top-3 z-10">
                    {showCoords ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-green-600 shadow-sm backdrop-blur-sm dark:bg-zinc-900/90 dark:text-green-400">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                            موقعیت ثبت شده
                        </span>
                    ) : (
                        <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-amber-600 shadow-sm backdrop-blur-sm dark:bg-zinc-900/90 dark:text-amber-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            موقعیت ثبت نشده
                        </span>
                    )}
                </div>

                {/* نقشه */}
                <div className="aspect-video w-full sm:aspect-4/3">
                    <NeshanMapView
                        lat={activeLat}
                        lng={activeLng}
                        salonName={salonName}
                        zoom={hasCoords || pickedCoords ? 15 : 12}
                        interactive={editable}
                        onLocationChange={handleLocationChange}
                    />
                </div>
            </div>

            {/* مختصات */}
            {showCoords && (
                <LocationCoordsBadge lat={showCoords.lat} lng={showCoords.lng} />
            )}

            {/* هشدار */}
            {!showCoords && (
                <div
                    dir="rtl"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 dark:border-amber-900/40 dark:bg-amber-950/20"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                        {editable
                            ? "برای ثبت موقعیت سالن، روی محل مورد نظر در نقشه کلیک کنید یا مارکر را بکشید."
                            : "مختصات دقیق برای این سالن ثبت نشده است."}
                    </p>
                </div>
            )}

            {/* اکشن‌ها */}
            {showCoords && (
                <LocationActions lat={showCoords.lat} lng={showCoords.lng} />
            )}

            {/* footer */}
            <p
                dir="rtl"
                className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500"
            >
                <MapPin className="h-3 w-3 shrink-0" />
                نقشه توسط سرویس نشان ارائه می‌شود
            </p>
        </div>
    );
}
