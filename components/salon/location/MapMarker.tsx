// components/salon/location/MapMarker.tsx
"use client";

type MapMarkerProps = {
    salonName?: string;
};

export function MapMarker({ salonName }: MapMarkerProps) {
    return (
        <div className="flex flex-col items-center">
            <div className="rounded-full border-2 border-white bg-indigo-500 p-2 shadow-lg">
                <div className="h-2 w-2 rounded-full bg-white" />
            </div>

            {salonName && (
                <div className="mt-1 rounded-md bg-white px-2 py-1 text-[11px] shadow dark:bg-zinc-800">
                    {salonName}
                </div>
            )}
        </div>
    );
}
