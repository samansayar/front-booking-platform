import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster as Sonner } from "sonner";

export const metadata: Metadata = {
  title: "Subscription Barber | رزرو آنلاین آرایشگاه",
  description: "پلتفرم نوبت‌دهی هوشمند برای آرایشگاه‌ها",
  themeColor: "#0f172a",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased select-none">
        <Providers>{children}</Providers>
        <Sonner position="top-center" richColors dir="rtl" />
      </body>
    </html>
  );
}
