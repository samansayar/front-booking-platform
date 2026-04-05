"use client";

import { useEffect, useRef, useCallback } from "react";
import { ITEM_HEIGHT, PICKER_HEIGHT } from "@/lib/utils";


interface ScrollColumnProps {
    items: string[];
    selectedIndex: number;
    onChange: (index: number) => void;
}

export default function ScrollColumn({ items, selectedIndex, onChange }: ScrollColumnProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);
    const startY = useRef(0);
    const startScrollTop = useRef(0);
    const animationFrame = useRef<number | null>(null);
    const isScrolling = useRef(false);

    // وقتی selectedIndex از بیرون تغییر کرد، اسکرول رو sync کن
    useEffect(() => {
        const el = containerRef.current;
        if (!el || isScrolling.current) return;
        el.scrollTop = selectedIndex * ITEM_HEIGHT;
    }, [selectedIndex]);

    const snapToNearest = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;

        const rawIndex = el.scrollTop / ITEM_HEIGHT;
        const snappedIndex = Math.round(rawIndex);
        const clamped = Math.max(0, Math.min(items.length - 1, snappedIndex));

        isScrolling.current = true;

        // smooth scroll به موقعیت صحیح
        el.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });

        // بعد از اتمام انیمیشن onChange رو صدا بزن
        setTimeout(() => {
            onChange(clamped);
            isScrolling.current = false;
        }, 200);
    }, [items.length, onChange]);

    // ── Native scroll (touch & wheel) ──────────────────────────────
    const handleScroll = useCallback(() => {
        if (isDragging.current) return;
        if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
        animationFrame.current = requestAnimationFrame(() => {
            // debounce: صبر کن اسکرول تموم بشه
        });
    }, []);

    const handleScrollEnd = useCallback(() => {
        snapToNearest();
    }, [snapToNearest]);

    // ── Mouse drag ──────────────────────────────────────────────────
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        const el = containerRef.current;
        if (!el) return;

        isDragging.current = true;
        startY.current = e.clientY;
        startScrollTop.current = el.scrollTop;
        el.style.cursor = "grabbing";
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging.current) return;
            const el = containerRef.current;
            if (!el) return;
            const delta = startY.current - e.clientY;
            el.scrollTop = startScrollTop.current + delta;
        };

        const handleMouseUp = () => {
            if (!isDragging.current) return;
            isDragging.current = false;
            const el = containerRef.current;
            if (el) el.style.cursor = "grab";
            snapToNearest();
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [snapToNearest]);

    // ── Touch ───────────────────────────────────────────────────────
    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        const el = containerRef.current;
        if (!el) return;
        startY.current = e.touches[0].clientY;
        startScrollTop.current = el.scrollTop;
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        const el = containerRef.current;
        if (!el) return;
        const delta = startY.current - e.touches[0].clientY;
        el.scrollTop = startScrollTop.current + delta;
        e.preventDefault();
    }, []);

    const handleTouchEnd = useCallback(() => {
        snapToNearest();
    }, [snapToNearest]);

    return (
        <div className="relative flex flex-col items-center" style={{ height: PICKER_HEIGHT }}>
            {/* سایه بالا */}
            <div
                className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * 2,
                    background: "linear-gradient(to bottom, hsl(var(--background)) 0%, transparent 100%)",
                }}
            />

            {/* هایلایت وسط */}
            <div
                className="absolute left-0 right-0 z-10 pointer-events-none border-y border-primary/30 bg-primary/5 rounded-md"
                style={{
                    top: ITEM_HEIGHT * 2,
                    height: ITEM_HEIGHT,
                }}
            />

            {/* سایه پایین */}
            <div
                className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * 2,
                    background: "linear-gradient(to top, hsl(var(--background)) 0%, transparent 100%)",
                }}
            />

            {/* لیست اسکرول‌شونده */}
            <div
                ref={containerRef}
                className="w-full overflow-y-scroll"
                style={{
                    height: PICKER_HEIGHT,
                    scrollbarWidth: "none",
                    cursor: "grab",
                    // padding بالا و پایین برای اینکه اولین/آخرین آیتم هم وسط قرار بگیره
                    paddingTop: ITEM_HEIGHT * 2,
                    paddingBottom: ITEM_HEIGHT * 2,
                }}
                onScroll={handleScroll}
                onScrollEnd={handleScrollEnd}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <style>{`
                    div::-webkit-scrollbar { display: none; }
                `}</style>
                {items.map((item, idx) => {
                    const distance = Math.abs(idx - selectedIndex);
                    const opacity = distance === 0 ? 1 : distance === 1 ? 0.5 : 0.25;
                    const scale = distance === 0 ? 1 : distance === 1 ? 0.85 : 0.7;

                    return (
                        <div
                            key={item}
                            className="flex items-center justify-center font-mono select-none transition-all duration-150"
                            style={{
                                height: ITEM_HEIGHT,
                                opacity,
                                transform: `scale(${scale})`,
                                fontSize: distance === 0 ? "1.25rem" : "1.3rem",
                                fontWeight: distance === 0 ? 700 : 400,
                                color: distance === 0 ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                            }}
                            onClick={() => {
                                const el = containerRef.current;
                                if (el) el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: "smooth" });
                                setTimeout(() => {
                                    onChange(idx);
                                    isScrolling.current = false;
                                }, 200);
                            }}
                        >
                            {item}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
