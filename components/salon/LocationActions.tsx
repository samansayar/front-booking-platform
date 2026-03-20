// components/salon/location/LocationActions.tsx
import { ExternalLink, Copy, Check } from "lucide-react";
import { useState } from "react";

type LocationActionsProps = {
    lat: number;
    lng: number;
};

export function LocationActions({ lat, lng }: LocationActionsProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(`${lat}, ${lng}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // fallback
        }
    };

    const openStreetMapUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

    return (
        <div dir="rtl" className="flex flex-wrap items-center gap-2">
            {/* کپی مختصات */}
            <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
                {copied ? (
                    <>
                        <Check className="h-3.5 w-3.5 text-green-500" />
                        <span className="text-green-600 dark:text-green-400">کپی شد</span>
                    </>
                ) : (
                    <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>کپی مختصات</span>
                    </>
                )}
            </button>

            {/* باز کردن در OpenStreetMap */}
            <a
                href={openStreetMapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>OpenStreetMap</span>
            </a>

            {/* باز کردن در گوگل مپس */}
            <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Google Maps</span>
            </a>
        </div>
    );
}
