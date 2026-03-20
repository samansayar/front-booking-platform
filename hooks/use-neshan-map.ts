import { useEffect, useRef, useCallback } from "react";
import { Salon } from "@/lib/types";
import { useSalonMarkers } from "./use-salon-markers";
import { useUserMarker } from "./use-user-marker";
import { getValidSalons, parseCoords } from "@/lib/marker-helpers";

type MapboxGL = typeof import("@neshan-maps-platform/mapbox-gl");
let _mapboxglCache: MapboxGL["default"] | null = null;

async function loadMapboxGL() {
  if (_mapboxglCache) return _mapboxglCache;
  const mod = await import("@neshan-maps-platform/mapbox-gl");
  _mapboxglCache = mod.default;
  return _mapboxglCache;
}

interface UseNeshanMapOptions {
  salons: Salon[];
  userLocation: { lat: number; lng: number } | null;
}

export function useNeshanMap(
  containerRef: React.RefObject<HTMLDivElement>,
  { salons, userLocation }: UseNeshanMapOptions
) {
  const mapRef = useRef<any>(null);
  const isLoadedRef = useRef(false);

  const { addMarkers, clearMarkers } = useSalonMarkers();
  const { addUserMarker } = useUserMarker();

  // ── تابع fitBounds روی همه سالن‌ها + کاربر ──────────────────────────
  const fitToSalons = useCallback(
    (mapboxgl: any, map: any) => {
      const valid = getValidSalons(salons);
      if (valid.length === 0) return;

      try {
        const bounds = new mapboxgl.LngLatBounds();
        valid.forEach((s) => {
          const c = parseCoords(s.lat, s.lng)!;
          bounds.extend([c.lng, c.lat]);
        });
        if (userLocation) {
          const uc = parseCoords(userLocation.lat, userLocation.lng);
          if (uc) bounds.extend([uc.lng, uc.lat]);
        }
        map.fitBounds(bounds, { padding: 60, maxZoom: 15, duration: 800 });
      } catch (err) {
        console.error("fitBounds failed:", err);
      }
    },
    [salons, userLocation]
  );

  // ── init نقشه (فقط یک بار) ──────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const center: [number, number] = userLocation
      ? [
          parseFloat(String(userLocation.lng)),
          parseFloat(String(userLocation.lat)),
        ]
      : [51.389, 35.6892];

    loadMapboxGL().then((mapboxgl) => {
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

        if (userLocation) addUserMarker(mapboxgl, map, userLocation);
        addMarkers(mapboxgl, map, salons);
        fitToSalons(mapboxgl, map);
      });

      // resize observer
      const ro = new ResizeObserver(() => map.resize());
      ro.observe(containerRef.current!);
      (map as any)._ro = ro;
    });

    return () => {
      (mapRef.current as any)?._ro?.disconnect();
      clearMarkers();
      mapRef.current?.remove();
      mapRef.current = null;
      isLoadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── آپدیت مارکرهای سالن وقتی salons تغییر کرد ──────────────────────
  useEffect(() => {
    if (!mapRef.current || !isLoadedRef.current) return;
    clearMarkers();
    loadMapboxGL().then((mapboxgl) => {
      if (!mapRef.current) return;
      addMarkers(mapboxgl, mapRef.current, salons);
    });
  }, [salons, addMarkers, clearMarkers]);

  // ── آپدیت موقعیت کاربر ──────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !isLoadedRef.current || !userLocation) return;
    const coords = parseCoords(userLocation.lat, userLocation.lng);
    if (!coords) return;

    loadMapboxGL().then((mapboxgl) => {
      if (!mapRef.current) return;
      addUserMarker(mapboxgl, mapRef.current, userLocation);
      mapRef.current.flyTo({
        center: [coords.lng, coords.lat],
        zoom: 13,
        duration: 1000,
        essential: true,
      });
    });
  }, [userLocation, addUserMarker]);
}
