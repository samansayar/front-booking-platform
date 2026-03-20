import { Salon } from "@/lib/types";

export function parseCoords(
  lat: unknown,
  lng: unknown
): { lat: number; lng: number } | null {
  const parsedLat = parseFloat(String(lat ?? ""));
  const parsedLng = parseFloat(String(lng ?? ""));
  if (isNaN(parsedLat) || isNaN(parsedLng)) return null;
  return { lat: parsedLat, lng: parsedLng };
}

export function getValidSalons(salons: Salon[]) {
  return salons.filter((s) => parseCoords(s.lat, s.lng) !== null);
}

export function injectPulseStyle() {
  if (document.getElementById("neshan-pulse-style")) return;
  const style = document.createElement("style");
  style.id = "neshan-pulse-style";
  style.textContent = `
    @keyframes pulse-ring {
      0%   { transform: scale(0.8); opacity: 1; }
      100% { transform: scale(2.5); opacity: 0; }
    }
    .salon-marker {
      cursor: pointer;
      transition: transform 0.2s ease;
    }
    .salon-marker__pin {
      width: 36px;
      height: 44px;
      fill: #6366f1;
      filter: drop-shadow(0 2px 6px rgba(99,102,241,0.5));
      transition: fill 0.2s ease;
    }
    .salon-marker:hover .salon-marker__pin {
      fill: #4f46e5;
    }
    .salon-popup .mapboxgl-popup-content {
      border-radius: 12px !important;
      padding: 0 !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.15) !important;
      overflow: hidden;
      min-width: 180px;
    }
    .salon-popup .mapboxgl-popup-tip {
      border-top-color: white !important;
    }
    .salon-popup__content {
      padding: 12px 14px;
      direction: rtl;
      font-family: inherit;
    }
    .salon-popup__content h3 {
      margin: 0 0 4px;
      font-size: 14px;
      font-weight: 600;
      color: #1e1b4b;
    }
    .salon-popup__content p {
      margin: 0 0 8px;
      font-size: 12px;
      color: #6b7280;
      line-height: 1.5;
    }
    .salon-popup__btn {
      display: block;
      width: 100%;
      padding: 6px 0;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 12px;
      cursor: pointer;
      text-align: center;
    }
    .salon-popup__btn:hover {
      background: #4f46e5;
    }
  `;
  document.head.appendChild(style);
}
