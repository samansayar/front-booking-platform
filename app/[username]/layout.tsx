import type { Metadata } from "next";
import { fetchApi } from "@/lib/api";

type Props = {
  params: Promise<{ username: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  try {
    const res = await fetchApi(
      `/api/v1/salons/by-username/${encodeURIComponent(username)}`
    );
    if (!res.ok) return { title: "سالن پیدا نشد" };
    const salon = (await res.json()) as { name?: string; description?: string };
    return {
      title: `${salon.name ?? username} | Subscription Barber`,
      description:
        salon.description ?? `پروفایل سالن ${salon.name ?? username} در Subscription Barber`,
    };
  } catch {
    return { title: "Subscription Barber" };
  }
}

export default function SalonProfileLayout({ children }: Props) {
  return children;
}
