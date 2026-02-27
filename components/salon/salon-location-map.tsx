"use client";

import { useMemo } from "react";

type SalonLocationMapProps = {
  lat?: number;
  lng?: number;
};

export function SalonLocationMap({ lat, lng }: SalonLocationMapProps) {
  const hasCoords = typeof lat === "number" && typeof lng === "number";

  const mapSrc = useMemo(() => {
    const centerLat = hasCoords ? lat : 35.6892; // Tehran default
    const centerLng = hasCoords ? lng : 51.3890;
    const query = `${centerLat},${centerLng}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${
      centerLng! - 0.01
    }%2C${centerLat! - 0.01}%2C${centerLng! + 0.01}%2C${
      centerLat! + 0.01
    }&layer=mapnik&marker=${centerLat}%2C${centerLng}`;
  }, [hasCoords, lat, lng]);

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="aspect-4/3 w-full">
          <iframe
            key={mapSrc}
            title="Salon location"
            src={mapSrc}
            className="h-full w-full border-0"
            loading="lazy"
          />
        </div>
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400" dir="rtl">
        با وارد کردن مختصات دقیق (lat, lng) نقشه روی موقعیت سالن شما تنظیم می‌شود. در
        صورت نیاز می‌توانید لینک باز کردن نقشه را در تب جدید استفاده کنید.
      </p>
      {hasCoords && (
        <a
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-primary underline underline-offset-4"
        >
          باز کردن موقعیت در نقشه
        </a>
      )}
    </div>
  );
}

