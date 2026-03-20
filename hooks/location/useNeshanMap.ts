// components/salon/location/useNeshanMap.ts
"use client";

import { LocationCoords } from "@/components/salon/location/NeshanMapView";
import { useEffect, useRef, useState } from "react";

const DEFAULT_CENTER: [number, number] = [51.389, 35.6892];

export function useNeshanMap({
  containerRef,
  lat,
  lng,
  zoom,
  salonName,
  interactive,
  onLocationChange,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  lat?: number;
  lng?: number;
  zoom: number;
  salonName?: string;
  interactive: boolean;
  onLocationChange?: (coords: LocationCoords) => void;
}) {
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const onChangeRef = useRef(onLocationChange);

  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [currentCoords, setCurrentCoords] = useState<LocationCoords | null>(
    () => {
      const la = parseFloat(String(lat ?? ""));
      const ln = parseFloat(String(lng ?? ""));
      if (isNaN(la) || isNaN(ln)) return null;
      return { lat: la, lng: ln };
    }
  );

  // همیشه ref رو آپدیت کن
  useEffect(() => {
    onChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  // ─── init map ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const la = parseFloat(String(lat ?? ""));
    const ln = parseFloat(String(lng ?? ""));
    const hasCoords = !isNaN(la) && !isNaN(ln);
    const center: [number, number] = hasCoords ? [ln, la] : DEFAULT_CENTER;

    let destroyed = false;

    import("@neshan-maps-platform/mapbox-gl")
      .then((mod) => {
        if (destroyed || !containerRef.current) return;

        const mapboxgl = mod.default;

        // inject styles
        if (!document.getElementById("neshan-mapbox-css")) {
          const link = document.createElement("link");
          link.id = "neshan-mapbox-css";
          link.rel = "stylesheet";
          link.href =
            "https://static.neshan.org/sdk/mapbox-gl/v1.13.2/mapbox-gl.css";
          document.head.appendChild(link);
        }

        if (!document.getElementById("neshan-location-styles")) {
          const style = document.createElement("style");
          style.id = "neshan-location-styles";
          style.textContent = `
            @keyframes location-pulse {
              0%   { transform: scale(0.8); opacity: 1; }
              100% { transform: scale(2.8); opacity: 0; }
            }
            .location-marker { cursor: grab; position: relative; width: 38px; height: 46px; }
            .location-marker:active { cursor: grabbing; }
            .location-marker__pin {
              width: 38px; height: 46px; fill: #6366f1;
              filter: drop-shadow(0 3px 8px rgba(99,102,241,0.5)); display: block;
            }
            .location-marker__ring {
              position: absolute; top: 40%; left: 50%;
              width: 20px; height: 20px;
              transform: translate(-50%, -50%);
              background: rgba(99,102,241,0.25);
              border-radius: 50%;
              animation: location-pulse 2s ease-out infinite;
              pointer-events: none;
            }
          `;
          document.head.appendChild(style);
        }

        // ─── ساخت نقشه ──────────────────────────────────────────────────
        const map = new mapboxgl.Map({
          container: containerRef.current,
          mapKey: process.env.NEXT_PUBLIC_NESHAN_API_KEY!,
          center,
          zoom: hasCoords ? zoom : 12,
          minZoom: 5,
          maxZoom: 19,
          attributionControl: false,
        });

        mapRef.current = map;

        // ─── تابع ساخت/آپدیت مارکر ──────────────────────────────────────
        function placeMarker(coords: LocationCoords) {
          // اگر مارکر قبلی داریم فقط جاش رو عوض کن
          if (markerRef.current) {
            markerRef.current.setLngLat([coords.lng, coords.lat]);
            return;
          }

          // ساخت element مارکر
          const el = document.createElement("div");
          el.className = "location-marker";
          el.innerHTML = `
            <div class="location-marker__ring"></div>
            <svg class="location-marker__pin" viewBox="0 0 38 46" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 2C10.716 2 4 8.716 4 17c0 11.314 15 27 15 27S34 28.314 34 17C34 8.716 27.284 2 19 2Z"/>
              <circle cx="19" cy="17" r="6.5" fill="white"/>
            </svg>
          `;

          const marker = new mapboxgl.Marker({
            element: el,
            anchor: "bottom",
            draggable: interactive,
          })
            .setLngLat([coords.lng, coords.lat])
            .addTo(map);

          // ─── drag handler ────────────────────────────────────────────
          if (interactive) {
            marker.on("dragend", () => {
              const lngLat = marker.getLngLat();
              const newCoords: LocationCoords = {
                lat: parseFloat(lngLat.lat.toFixed(7)),
                lng: parseFloat(lngLat.lng.toFixed(7)),
              };
              setCurrentCoords(newCoords);
              onChangeRef.current?.(newCoords);
            });
          }

          markerRef.current = marker;
        }

        // ─── map load ────────────────────────────────────────────────────
        map.on("load", () => {
          if (destroyed) return;
          setIsLoading(false);

          // مارکر اولیه
          if (hasCoords) {
            placeMarker({ lat: la, lng: ln });
          }

          // ─── کلیک برای انتخاب موقعیت ────────────────────────────────
          if (interactive) {
            map.on("click", (e: any) => {
              const newCoords: LocationCoords = {
                lat: parseFloat(e.lngLat.lat.toFixed(7)),
                lng: parseFloat(e.lngLat.lng.toFixed(7)),
              };

              // ذخیره در state
              setCurrentCoords(newCoords);

              // اطلاع به parent
              onChangeRef.current?.(newCoords);

              // نمایش/جابجایی مارکر
              placeMarker(newCoords);
            });
          }
        });

        map.on("error", (e: any) => {
          console.error("Map error:", e);
          if (!destroyed) {
            setMapError("خطا در بارگذاری نقشه");
            setIsLoading(false);
          }
        });

        // ResizeObserver
        const ro = new ResizeObserver(() => map.resize());
        ro.observe(containerRef.current!);
        (map as any)._ro = ro;
      })
      .catch((err) => {
        console.error("Map init failed:", err);
        if (!destroyed) {
          setMapError("بارگذاری نقشه با مشکل مواجه شد");
          setIsLoading(false);
        }
      });

    return () => {
      destroyed = true;
      (mapRef.current as any)?._ro?.disconnect();
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // فقط یک بار اجرا شه
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { mapRef, currentCoords, isLoading, mapError };
}
