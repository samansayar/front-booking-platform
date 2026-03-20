"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useExploreStore } from "@/lib/store/explore-store";
import ExploreHeader from "@/components/explore/ExploreHeader";
import FilterSidebar from "@/components/explore/FilterSidebar";
import SalonList from "@/components/explore/SalonList";
import { Button } from "@/components/ui/button";
import { Map, List } from "lucide-react";
import LocationErrorBanner from "@/components/explore/LocationErrorBanner";
import { useUserLocation } from "@/hooks/use-user-location";
import { useAllSalonsQuery } from "@/lib/queries/salons";
import { Skeleton } from "@/components/ui/skeleton";

const SalonMap = dynamic(() => import("@/components/explore/SalonMap"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-muted animate-pulse rounded-xl flex items-center justify-center">
            <p className="text-muted-foreground text-sm">در حال بارگذاری نقشه...</p>
        </div>
    ),
});

export default function ExplorePage() {
    const [filterOpen, setFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState<"list" | "map">("list");
    const { filteredSalons, applyFilters, setSalons } = useExploreStore();
    const { data: salons, isLoading: isLoadingSalons } = useAllSalonsQuery();
    const { location: userLocation, error: locationError, loading: locationLoading, requestLocation } = useUserLocation();
    // useLocationErrorToast(locationError,requestLocation);
    useEffect(() => {
        applyFilters();

        if (viewMode === 'map') {
            requestLocation();
        }
    }, []);

    useEffect(() => {
        console.log(salons)
        setSalons(isLoadingSalons ? [] : salons ?? [] as any)
    }, [salons]);

    if (isLoadingSalons) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-24 rounded-xl" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-40 rounded-xl" />
                    ))}
                </div>
            </div>
        )
    }
    return (
        <div className="min-h-screen bg-background pb-20">
            <ExploreHeader onFilterClick={() => setFilterOpen(true)} />
            <FilterSidebar isOpen={filterOpen} onClose={() => setFilterOpen(false)} />

            <div className="max-w-7xl mx-auto lg:px-4 lg:py-4 relative">
                {/* View toggle */}
                <div className="flex justify-end absolute left-4 top-4 z-20">
                    <div className="inline-flex rounded-lg border border-border bg-muted p-1">
                        <Button
                            variant={viewMode === "list" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setViewMode("list")}
                            className="gap-2"
                        >
                            <List className="w-4 h-4" />
                            لیست
                        </Button>
                        <Button
                            variant={viewMode === "map" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setViewMode("map")}
                            className="gap-2"
                        >
                            <Map className="w-4 h-4" />
                            نقشه
                        </Button>
                    </div>
                </div>
                {/* Content */}
                {viewMode === "list" ? (
                    <div className="px-3 pt-16 relative">
                        <SalonList />
                    </div>
                ) : (
                    <div className="space-y-4" style={{ position: "relative", height: "calc(100vh - 100px)", minHeight: "400px" }}>
                        {/* <LocationErrorBanner error={locationError} onRetry={requestLocation} /> */}
                        <SalonMap salons={filteredSalons} userLocation={userLocation} />
                    </div>
                )}
            </div>
        </div>
    );
}
