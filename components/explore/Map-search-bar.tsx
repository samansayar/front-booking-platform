// components/explore/MapSearchBar.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NeshanSearchItem } from "@/lib/store/map-store";
import { useDebounce } from "@/hooks/useDebounce";
import { useNeshanSearch } from "@/hooks/use-neshan-search";

interface MapSearchBarProps {
    userLocation: { lat: number; lng: number } | null;
    onSelectResult: (item: NeshanSearchItem) => void;
}

export default function MapSearchBar({
    userLocation,
    onSelectResult,
}: MapSearchBarProps) {
    const [inputValue, setInputValue] = useState("");
    const [open, setOpen] = useState(false);
    const debouncedTerm = useDebounce(inputValue, 400);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const { data, isFetching } = useNeshanSearch(debouncedTerm, userLocation);

    // بستن dropdown با کلیک بیرون
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    useEffect(() => {
        if (data?.items?.length) setOpen(true);
    }, [data]);

    function handleSelect(item: NeshanSearchItem) {
        setInputValue(item.title);
        setOpen(false);
        onSelectResult(item);
    }

    function handleClear() {
        setInputValue("");
        setOpen(false);
    }

    return (
        <div ref={wrapperRef} className="relative w-full" dir="rtl">
            <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onFocus={() => data?.items?.length && setOpen(true)}
                    placeholder="جستجوی محله، خیابان یا مکان..."
                    className="pr-9 pl-9 bg-white/70 backdrop-blur-sm shadow-md border-0 rounded-xl h-11 text-sm"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    {isFetching ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    ) : inputValue ? (
                        <button onClick={handleClear}>
                            <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </button>
                    ) : null}
                </div>
            </div>

            {open && data?.items && data.items.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-xl border z-50 max-h-64 overflow-y-auto">
                    {data.items.map((item, i) => (
                        <button
                            key={i}
                            onClick={() => handleSelect(item)}
                            className="w-full flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-right border-b last:border-0"
                        >
                            <MapPin className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                    {item.title}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                    {item.address || item.region}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
