import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Salon } from "@/lib/types";
import { injectPulseStyle, parseCoords } from "@/lib/marker-helpers";

export function useSalonMarkers() {
  const router = useRouter();
  const markersRef = useRef<any[]>([]);

  const createMarker = useCallback(
    (mapboxgl: any, map: any, salon: Salon) => {
      const coords = parseCoords(salon.lat, salon.lng);
      if (!coords) {
        console.warn(`Invalid coords for salon ${salon.id}`);
        return null;
      }

      injectPulseStyle();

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
          <button class="salon-popup__btn" data-id="${salon.id}" data-username="${salon.username ?? ""}">
            مشاهده سالن
          </button>
        </div>
      `);

      popup.on("open", () => {
        const btn = document.querySelector<HTMLButtonElement>(
          `.salon-popup__btn[data-id="${salon.id}"]`
        );
        btn?.addEventListener("click", () => {
          router.push(`/salon/${salon.username || salon.id}`);
        });
      });

      try {
        const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([coords.lng, coords.lat])
          .setPopup(popup)
          .addTo(map);
        return marker;
      } catch (err) {
        console.error(`Marker creation failed for salon ${salon.id}:`, err);
        return null;
      }
    },
    [router]
  );

  const addMarkers = useCallback(
    (mapboxgl: any, map: any, salons: Salon[]) => {
      salons.forEach((salon) => {
        const marker = createMarker(mapboxgl, map, salon);
        if (marker) markersRef.current.push(marker);
      });
    },
    [createMarker]
  );

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
  }, []);

  return { addMarkers, clearMarkers };
}
