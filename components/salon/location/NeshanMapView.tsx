// components/salon/location/NeshanMapView.tsx
"use client";

import { useNeshanMap } from "@/hooks/location/useNeshanMap";
import { useRef } from "react";


export type LocationCoords = { lat: number; lng: number };


type NeshanMapViewProps = {
    lat?: number;
    lng?: number;
    salonName?: string;
    zoom?: number;
    interactive?: boolean;
    onLocationChange?: (coords: LocationCoords) => void;
};

export default function NeshanMapView({
    lat,
    lng,
    salonName,
    zoom = 15,
    interactive = false,
    onLocationChange,
}: NeshanMapViewProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const { currentCoords, isLoading, mapError } = useNeshanMap({
        containerRef,
        lat,
        lng,
        zoom,
        salonName,
        interactive,
        onLocationChange,
    });

    if (mapError) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-zinc-100 dark:bg-zinc-900">
                <span className="text-3xl">🗺️</span>
                <p className="text-xs text-zinc-500">{mapError}</p>
            </div>
        );
    }

    return (
        <div className="relative h-full w-full overflow-hidden">

            {/* Loading */}
            {isLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-zinc-100 dark:bg-zinc-900">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                    <span className="text-xs text-zinc-500">در حال بارگذاری نقشه...</span>
                </div>
            )}

            {/* راهنما */}
            {interactive && !isLoading && (
                <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
                    روی نقشه کلیک کنید یا مارکر را بکشید
                </div>
            )}

            {/* نمایش مختصات انتخاب شده */}
            {currentCoords && !isLoading && (
                <div className="absolute right-3 top-3 z-10 rounded-lg bg-white/90 px-3 py-2 text-xs shadow-md backdrop-blur-sm dark:bg-zinc-800/90">
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">موقعیت انتخابی</p>
                    <p className="mt-0.5 font-mono text-zinc-500 dark:text-zinc-400" dir="ltr">
                        {currentCoords.lat.toFixed(5)}, {currentCoords.lng.toFixed(5)}
                    </p>
                </div>
            )}

            {/* Container نقشه */}
            <div ref={containerRef} className="h-full w-full" />

        </div>
    );
}
