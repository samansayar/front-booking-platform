// components/salon/location/SalonLocationMap.tsx
"use client";

import dynamic from "next/dynamic";
import { MapPin, AlertCircle } from "lucide-react";
import { LocationCoordsBadge } from "../LocationCoordsBadge";
import { LocationActions } from "../LocationActions";

const NeshanMapView = dynamic(() => import("./NeshanMapView"), {
    ssr: false,
});

const DEFAULT_LAT = 35.6892;
const DEFAULT_LNG = 51.389;

type SalonLocationMapProps = {
    lat?: number;
    lng?: number;
    salonName?: string;
};

export function SalonLocationMap({ lat, lng, salonName }: SalonLocationMapProps) {

    const hasCoords =
        typeof lat === "number" &&
        typeof lng === "number" &&
        !isNaN(lat) &&
        !isNaN(lng);

    const centerLat = hasCoords ? lat! : DEFAULT_LAT;
    const centerLng = hasCoords ? lng! : DEFAULT_LNG;

    return (
        <div className="space-y-3">

            <div className="relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">

                {/* وضعیت مختصات */}
                <div className="absolute right-3 top-3 z-10">
                    {hasCoords ? (
                        <span className="flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs text-green-600 shadow dark:bg-zinc-900">
                            موقعیت ثبت شده
                        </span>
                    ) : (
                        <span className="flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs text-amber-600 shadow dark:bg-zinc-900">
                            موقعیت ثبت نشده
                        </span>
                    )}
                </div>

                {/* نقشه */}
                <div className="aspect-video w-full sm:aspect-4/3">
                    <NeshanMapView
                        lat={centerLat}
                        lng={centerLng}
                        salonName={salonName}
                        zoom={hasCoords ? 15 : 11}
                    />
                </div>

            </div>

            {/* مختصات */}
            {hasCoords && <LocationCoordsBadge lat={lat!} lng={lng!} />}

            {/* هشدار */}
            {!hasCoords && (
                <div
                    dir="rtl"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs dark:border-amber-900/40 dark:bg-amber-950/20"
                >
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                    مختصات برای این سالن ثبت نشده است.
                </div>
            )}

            {/* اکشن‌ها */}
            {hasCoords && <LocationActions lat={lat!} lng={lng!} />}

            {/* footer */}
            <p
                dir="rtl"
                className="flex items-center gap-1 text-xs text-zinc-400"
            >
                <MapPin className="h-3 w-3" />
                نقشه توسط سرویس نشان ارائه می‌شود
            </p>

        </div>
    );
}
