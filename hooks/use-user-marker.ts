import { injectPulseStyle, parseCoords } from "@/lib/marker-helpers";
import { useCallback, useRef } from "react";

export function useUserMarker() {
  const userMarkerRef = useRef<any>(null);

  const addUserMarker = useCallback(
    (
      mapboxgl: any,
      map: any,
      location: { lat: number; lng: number }
    ) => {
      userMarkerRef.current?.remove();

      const coords = parseCoords(location.lat, location.lng);
      if (!coords) return;

      injectPulseStyle();

      const el = document.createElement("div");
      el.style.cssText = "width:20px;height:20px;position:relative;";
      el.innerHTML = `
        <div style="
          position:absolute;inset:-6px;
          background:rgba(99,102,241,0.2);
          border-radius:50%;
          animation:pulse-ring 2s ease-out infinite;
        "></div>
        <div style="
          width:20px;height:20px;
          background:#6366f1;
          border-radius:50%;
          border:3px solid white;
          box-shadow:0 2px 8px rgba(99,102,241,0.5);
          position:relative;z-index:1;
        "></div>
      `;

      userMarkerRef.current = new mapboxgl.Marker({
        element: el,
        anchor: "center",
      })
        .setLngLat([coords.lng, coords.lat])
        .addTo(map);
    },
    []
  );

  const removeUserMarker = useCallback(() => {
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
  }, []);

  return { addUserMarker, removeUserMarker };
}
