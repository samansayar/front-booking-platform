import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Subscription Barber",
    short_name: "SubBarber",
    description: "پلتفرم نوبت‌دهی هوشمند برای آرایشگاه‌ها",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "fa-IR",
    dir: "rtl",
    theme_color: "#0f172a",
    background_color: "#000000",
    "icons": [
        {
            "src": "/next.svg",
            "sizes": "192x192",
            "type": "image/svg"
        },
        {
            "src": "/next.svg",
            "sizes": "512x512",
            "type": "image/svg"
        }
    ]
  };
}
