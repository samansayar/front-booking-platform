// components/explore/SalonMap.tsx
"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Salon } from "@/lib/types";
import "@neshan-maps-platform/mapbox-gl/dist/NeshanMapboxGl.css";
import { NeshanSearchItem, useMapStore } from "@/lib/store/map-store";
import SalonSlider from "./Salon-slider";

interface SalonMapProps {
    salons: Salon[];
    userLocation: { lat: number; lng: number } | null;
}

type MapboxGL = typeof import("@neshan-maps-platform/mapbox-gl");
let mapboxglInstance: MapboxGL["default"] | null = null;

async function getMapboxGL() {
    if (mapboxglInstance) return mapboxglInstance;
    const mod = await import("@neshan-maps-platform/mapbox-gl");
    mapboxglInstance = mod.default;
    return mapboxglInstance;
}

function parseCoords(lat: unknown, lng: unknown) {
    const la = parseFloat(String(lat ?? ""));
    const ln = parseFloat(String(lng ?? ""));
    if (isNaN(la) || isNaN(ln)) return null;
    return { lat: la, lng: ln };
}

function injectStyles() {
    if (document.getElementById("salon-map-styles")) return;
    const style = document.createElement("style");
    style.id = "salon-map-styles";
    style.textContent = `
    @keyframes pulse-ring {
      0%   { transform: scale(0.8); opacity: 1; }
      100% { transform: scale(2.5); opacity: 0; }
    }
    .salon-marker { cursor:pointer; transition:transform 0.2s ease; will-change:transform; }
    .salon-marker__pin { width:36px; height:44px; fill:#6366f1; filter:drop-shadow(0 2px 6px rgba(99,102,241,0.45)); transition:fill 0.2s ease; display:block; }
    .salon-marker:hover .salon-marker__pin { fill:#4f46e5; }
    .salon-marker--selected .salon-marker__pin { fill:#dc2626; }
    .salon-popup .mapboxgl-popup-content { border-radius:12px !important; padding:0 !important; box-shadow:0 8px 32px rgba(0,0,0,0.15) !important; overflow:hidden; min-width:190px; }
    .salon-popup .mapboxgl-popup-tip { border-top-color:#fff !important; }
    .salon-popup__content { padding:12px 14px; direction:rtl; }
    .salon-popup__content h3 { margin:0 0 4px; font-size:14px; font-weight:600; color:#1e1b4b; }
    .salon-popup__content p { margin:0 0 8px; font-size:12px; color:#6b7280; line-height:1.5; }
    .salon-popup__btn { display:block; width:100%; padding:7px 0; background:#6366f1; color:#fff; border:none; border-radius:8px; font-size:12px; cursor:pointer; text-align:center; transition:background 0.15s; }
    .salon-popup__btn:hover { background:#4f46e5; }
    .search-result-marker { width:12px; height:12px; background:#f59e0b; border-radius:50%; border:2px solid white; box-shadow:0 2px 6px rgba(245,158,11,0.5); }
  `;
    document.head.appendChild(style);
}

export default function SalonMap({ salons, userLocation }: SalonMapProps) {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);
    const markersRef = useRef<any[]>([]);
    const userMarkerRef = useRef<any>(null);
    const searchMarkerRef = useRef<any>(null);
    const isLoadedRef = useRef(false);

    const { selectedSalon } = useMapStore();

    // ─── هایلایت مارکر انتخاب‌شده از slider ──────────────────────────────────
    useEffect(() => {
        markersRef.current.forEach((m) => {
            m.getElement()?.classList.remove("salon-marker--selected");
        });
        if (!selectedSalon) return;
        const target = markersRef.current.find(
            (m) => m._salonId === selectedSalon.id
        );
        if (target) {
            target.getElement()?.classList.add("salon-marker--selected");
            const coords = parseCoords(selectedSalon.lat, selectedSalon.lng);
            if (coords && mapRef.current) {
                mapRef.current.flyTo({
                    center: [coords.lng, coords.lat],
                    zoom: 15,
                    duration: 600,
                });
                target.togglePopup();
            }
        }
    }, [selectedSalon]);

    const createSalonMarker = useCallback(
        (mapboxgl: any, map: any, salon: Salon) => {
            const coords = parseCoords(salon.lat, salon.lng);
            if (!coords) return null;

            injectStyles();

            const el = document.createElement("div");
            el.className = "salon-marker";
            el.innerHTML = `
        <svg class="salon-marker__pin" viewBox="0 0 36 44" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 2C10.268 2 4 8.268 4 16c0 10.5 14 26 14 26S32 26.5 32 16C32 8.268 25.732 2 18 2Z"/>
          <circle cx="18" cy="16" r="6" fill="white"/>
        </svg>
      `;

            const popup = new mapboxgl.Popup({
                offset: [0, -40],
                closeButton: false,
                className: "salon-popup",
            }).setHTML(`
        <div class="salon-popup__content">
          <h3>${salon.name}</h3>
          ${salon.address ? `<p>${salon.address}</p>` : ""}
          <button class="salon-popup__btn" data-id="${salon.id}">مشاهده سالن</button>
        </div>
      `);

            popup.on("open", () => {
                const btn = document.querySelector<HTMLButtonElement>(
                    `.salon-popup__btn[data-id="${salon.id}"]`
                );
                btn?.addEventListener("click", () => {
                    router.push(`/${salon.username || salon.id}`);
                });
            });

            try {
                const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
                    .setLngLat([coords.lng, coords.lat])
                    .setPopup(popup)
                    .addTo(map);
                // ذخیره id روی مارکر برای هایلایت
                marker._salonId = salon.id;
                return marker;
            } catch (err) {
                console.error(`Marker failed for salon ${salon.id}:`, err);
                return null;
            }
        },
        [router]
    );

    const addUserLocationMarker = useCallback(
        (mapboxgl: any, map: any, loc: { lat: number; lng: number }) => {
            userMarkerRef.current?.remove();
            const coords = parseCoords(loc.lat, loc.lng);
            if (!coords) return;

            injectStyles();

            const el = document.createElement("div");
            el.style.cssText = "width:20px;height:20px;position:relative;";
            el.innerHTML = `
        <div style="position:absolute;inset:-6px;background:rgba(99,102,241,0.2);border-radius:50%;animation:pulse-ring 2s ease-out infinite;"></div>
        <div style="width:20px;height:20px;background:#6366f1;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(99,102,241,0.5);position:relative;z-index:1;"></div>
      `;

            try {
                userMarkerRef.current = new mapboxgl.Marker({ element: el, anchor: "center" })
                    .setLngLat([coords.lng, coords.lat])
                    .addTo(map);
            } catch (err) {
                console.error("User marker failed:", err);
            }
        },
        []
    );

    const fitToSalons = useCallback(
        (mapboxgl: any, map: any) => {
            const valid = salons.filter((s) => parseCoords(s.lat, s.lng));
            if (valid.length === 0) return;
            try {
                const bounds = new mapboxgl.LngLatBounds();
                valid.forEach((s) => {
                    const c = parseCoords(s.lat, s.lng)!;
                    bounds.extend([c.lng, c.lat]);
                });
                const uc = userLocation ? parseCoords(userLocation.lat, userLocation.lng) : null;
                if (uc) bounds.extend([uc.lng, uc.lat]);
                map.fitBounds(bounds, { padding: 60, maxZoom: 15, duration: 800 });
            } catch (err) {
                console.error("fitBounds failed:", err);
            }
        },
        [salons, userLocation]
    );

    // ─── init نقشه ────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const uc = userLocation ? parseCoords(userLocation.lat, userLocation.lng) : null;
        const center: [number, number] = uc ? [uc.lng, uc.lat] : [51.389, 35.6892];

        getMapboxGL().then((mapboxgl) => {
            if (!containerRef.current) return;

            const map = new mapboxgl.Map({
                container: containerRef.current,
                mapKey: process.env.NEXT_PUBLIC_NESHAN_API_KEY!,
                center,
                zoom: 13,
                minZoom: 5,
                maxZoom: 18,
                attributionControl: false,
            });

            mapRef.current = map;

            map.on("load", () => {
                isLoadedRef.current = true;
                if (userLocation) addUserLocationMarker(mapboxgl, map, userLocation);
                salons.forEach((salon) => {
                    const marker = createSalonMarker(mapboxgl, map, salon);
                    if (marker) markersRef.current.push(marker);
                });
                fitToSalons(mapboxgl, map);
            });

            const ro = new ResizeObserver(() => map.resize());
            ro.observe(containerRef.current!);
            (map as any)._ro = ro;
        });

        return () => {
            (mapRef.current as any)?._ro?.disconnect();
            markersRef.current.forEach((m) => m.remove());
            markersRef.current = [];
            userMarkerRef.current?.remove();
            userMarkerRef.current = null;
            searchMarkerRef.current?.remove();
            searchMarkerRef.current = null;
            mapRef.current?.remove();
            mapRef.current = null;
            isLoadedRef.current = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ─── آپدیت مارکرهای سالن ─────────────────────────────────────────────────
    useEffect(() => {
        if (!mapRef.current || !isLoadedRef.current) return;
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        getMapboxGL().then((mapboxgl) => {
            if (!mapRef.current) return;
            salons.forEach((salon) => {
                const marker = createSalonMarker(mapboxgl, mapRef.current, salon);
                if (marker) markersRef.current.push(marker);
            });
        });
    }, [salons, createSalonMarker]);

    // ─── آپدیت موقعیت کاربر ──────────────────────────────────────────────────
    useEffect(() => {
        if (!mapRef.current || !isLoadedRef.current || !userLocation) return;
        const coords = parseCoords(userLocation.lat, userLocation.lng);
        if (!coords) return;
        getMapboxGL().then((mapboxgl) => {
            if (!mapRef.current) return;
            addUserLocationMarker(mapboxgl, mapRef.current, userLocation);
            mapRef.current.flyTo({
                center: [coords.lng, coords.lat],
                zoom: 13,
                duration: 1000,
                essential: true,
            });
        });
    }, [userLocation, addUserLocationMarker]);

    return (
        <div className="flex flex-col gap-3" style={{ height: "100%" }}>
            {/* سرچ بار */}

            {/* نقشه */}
            <div className="relative flex-1 min-h-0">
                {/* <div className="px-1 absolute inset-x-0 h-11 inset-y-2 z-10">
                    <MapSearchBar
                        userLocation={userLocation}
                        onSelectResult={handleSearchResult}
                    />
                </div> */}
                <div
                    ref={containerRef}
                    className="absolute inset-0 w-full h-full"
                    style={{
                        borderRadius: "12px",
                        overflow: "hidden",
                    }}
                />
            </div>

            {/* اسلایدر سالن‌ها */}
            <SalonSlider salons={salons} />
        </div>
    );
}
