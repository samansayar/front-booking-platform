import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster as Sonner } from "sonner";
import { DirectionProvider } from "@/components/ui/direction";

export const metadata: Metadata = {
    title: "Subscription Barber | رزرو آنلاین آرایشگاه",
    description: "پلتفرم نوبت‌دهی هوشمند برای آرایشگاه‌ها",
    manifest: "/manifest.webmanifest",
};

export const viewport = {
    themeColor: "#0f172a",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="fa" dir="rtl">
            <body className="antialiased select-none">
                <DirectionProvider dir="rtl">
                    <Providers>{children}</Providers>
                    <Sonner position="bottom-center" richColors dir="rtl" />
                </DirectionProvider>

            </body>
        </html>
    );
}
