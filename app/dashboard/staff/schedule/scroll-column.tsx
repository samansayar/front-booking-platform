"use client";

import { useEffect, useRef, useCallback } from "react";
import {
    useMotionValue,
    useTransform,
    motion,
    animate,
} from "framer-motion";
import { ITEM_HEIGHT, PICKER_HEIGHT } from "@/lib/utils";

interface ScrollColumnProps {
    items: string[];
    selectedIndex: number;
    onChange: (index: number) => void;
}

const VISIBLE_ITEMS = 2;

// هر آیتم opacity/scale رو مستقیم از scrollY motion value میگیره
function PickerItem({
    label,
    index,
    scrollY,
    totalItems,
    onTap,
}: {
    label: string;
    index: number;
    scrollY: ReturnType<typeof useMotionValue<number>>;
    totalItems: number;
    onTap: () => void;
}) {
    // فاصله این آیتم از مرکز (بر حسب ITEM_HEIGHT)
    const distance = useTransform(scrollY, (s) => {
        const centerIndex = s / ITEM_HEIGHT;
        return Math.abs(index - centerIndex);
    });

    const opacity = useTransform(distance, [0, 1, 2], [1, 0.5, 0.2]);
    const scale = useTransform(distance, [0, 1, 2], [1, 0.88, 0.72]);
    const color = useTransform(distance, (d) =>
        d < 0.5 ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"
    );
    const fontWeight = useTransform(distance, (d) => (d < 0.5 ? 700 : 400));

    return (
        <motion.div
            style={{
                height: ITEM_HEIGHT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "monospace",
                fontSize: "1.25rem",
                opacity,
                scale,
                color,
                fontWeight,
                scrollSnapAlign: "start",
                cursor: "pointer",
            }}
            onTap={onTap}
        >
            {label}
        </motion.div>
    );
}

export default function ScrollColumn({
    items,
    selectedIndex,
    onChange,
}: ScrollColumnProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollY = useMotionValue(selectedIndex * ITEM_HEIGHT);
    const isTouching = useRef(false);
    const isAnimating = useRef(false);
    const lastCommitted = useRef(selectedIndex);
    const scrollEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const dragState = useRef({ active: false, startY: 0, startScrollTop: 0 });
    const rafRef = useRef<number | null>(null);

    // sync scrollY motion value با scroll واقعی DOM
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onScroll = () => scrollY.set(el.scrollTop);
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, [scrollY]);

    // sync از بیرون
    useEffect(() => {
        if (lastCommitted.current === selectedIndex) return;
        lastCommitted.current = selectedIndex;
        const el = containerRef.current;
        if (!el || isTouching.current) return;
        snapTo(selectedIndex, false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedIndex]);

    const commitIndex = useCallback(
        (index: number) => {
            const clamped = Math.max(0, Math.min(items.length - 1, index));
            lastCommitted.current = clamped;
            onChange(clamped);
        },
        [items.length, onChange]
    );

    // snapTo با framer-motion animate - فیزیک واقعی
    const snapTo = useCallback(
        (index: number, withSpring = true) => {
            const el = containerRef.current;
            if (!el) return;
            const target = index * ITEM_HEIGHT;

            if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current);
            isAnimating.current = true;

            if (withSpring) {
                // framer-motion spring روی scrollTop DOM
                animate(el.scrollTop, target, {
                    type: "spring",
                    stiffness: 400,
                    damping: 40,
                    mass: 0.8,
                    onUpdate: (v) => {
                        el.scrollTop = v;
                        scrollY.set(v);
                    },
                    onComplete: () => {
                        isAnimating.current = false;
                        commitIndex(index);
                    },
                });
            } else {
                el.scrollTo({ top: target, behavior: "smooth" });
                scrollEndTimer.current = setTimeout(() => {
                    isAnimating.current = false;
                    commitIndex(index);
                }, 300);
            }
        },
        [commitIndex, scrollY]
    );

    const snapToNearest = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;
        const index = Math.round(el.scrollTop / ITEM_HEIGHT);
        snapTo(Math.max(0, Math.min(items.length - 1, index)));
    }, [items.length, snapTo]);

    // ── Touch ──
    const handleTouchStart = useCallback(() => {
        isTouching.current = true;
        isAnimating.current = false;
        if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current);
    }, []);

    const handleTouchEnd = useCallback(() => {
        isTouching.current = false;
        // momentum scroll کمی طول میکشه
        scrollEndTimer.current = setTimeout(snapToNearest, 80);
    }, [snapToNearest]);

    // ── Mouse drag ──
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        const el = containerRef.current;
        if (!el) return;
        isAnimating.current = false;
        dragState.current = {
            active: true,
            startY: e.clientY,
            startScrollTop: el.scrollTop,
        };
        el.style.cursor = "grabbing";
    }, []);

    useEffect(() => {
        const onMouseMove = (e: MouseEvent) => {
            if (!dragState.current.active) return;
            const el = containerRef.current;
            if (!el) return;
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(() => {
                const delta = dragState.current.startY - e.clientY;
                const newTop = dragState.current.startScrollTop + delta;
                el.scrollTop = newTop;
                scrollY.set(newTop);
            });
        };

        const onMouseUp = () => {
            if (!dragState.current.active) return;
            dragState.current.active = false;
            const el = containerRef.current;
            if (el) el.style.cursor = "grab";
            snapToNearest();
        };

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("mouseup", onMouseUp);
        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };
    }, [snapToNearest, scrollY]);

    useEffect(() => {
        return () => {
            if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <div
            className="relative flex flex-col items-center select-none"
            style={{ height: PICKER_HEIGHT }}
        >
            {/* سایه بالا */}
            <div
                className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * VISIBLE_ITEMS,
                    background:
                        "linear-gradient(to bottom, hsl(var(--background)) 20%, transparent 100%)",
                }}
            />

            {/* هایلایت مرکز */}
            <div
                className="absolute left-0 right-0 z-10 pointer-events-none border-y border-primary/30 bg-primary/5 rounded-md"
                style={{
                    top: ITEM_HEIGHT * VISIBLE_ITEMS,
                    height: ITEM_HEIGHT,
                }}
            />

            {/* سایه پایین */}
            <div
                className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none"
                style={{
                    height: ITEM_HEIGHT * VISIBLE_ITEMS,
                    background:
                        "linear-gradient(to top, hsl(var(--background)) 20%, transparent 100%)",
                }}
            />

            {/* لیست */}
            <div
                ref={containerRef}
                className="w-full overflow-y-scroll"
                style={{
                    height: PICKER_HEIGHT,
                    scrollbarWidth: "none",
                    cursor: "grab",
                    paddingTop: ITEM_HEIGHT * VISIBLE_ITEMS,
                    paddingBottom: ITEM_HEIGHT * VISIBLE_ITEMS,
                    scrollSnapType: "y mandatory",
                    WebkitOverflowScrolling: "touch",
                    overscrollBehavior: "contain",
                }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={handleTouchEnd}
            >
                {items.map((item, idx) => (
                    <PickerItem
                        key={item}
                        label={item}
                        index={idx}
                        scrollY={scrollY}
                        totalItems={items.length}
                        onTap={() => snapTo(idx)}
                    />
                ))}
            </div>
        </div>
    );
}
