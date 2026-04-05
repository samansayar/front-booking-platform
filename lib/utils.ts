import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


/* ------------------------------------------------------------------ */
/* Constants                                                            */
/* ------------------------------------------------------------------ */

export const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
export const MINUTES_STEP = 15;
export const MINUTES = Array.from(
    { length: 60 / MINUTES_STEP },
    (_, i) => String(i * MINUTES_STEP).padStart(2, "0")
);

export const WEEK_DAYS = [
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه",
    "شنبه",
];

export const ITEM_HEIGHT = 44;
export const VISIBLE_ITEMS = 5;
export const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

export function addOneHour(time: string): string {
    const [h, m] = time.split(":").map(Number);
    const newHour = (h + 1) % 24;
    return `${String(newHour).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime(h: number, m: number): string {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseTime(time: string): { h: number; m: number } {
    const [h, m] = time.split(":").map(Number);
    return { h: isNaN(h) ? 0 : h, m: isNaN(m) ? 0 : m };
}
