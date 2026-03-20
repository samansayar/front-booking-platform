
// store/mapStore.ts
import { create } from "zustand";
import { Salon } from "@/lib/types";

interface MapStore {
    selectedSalon: Salon | null;
    setSelectedSalon: (salon: Salon | null) => void;
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    searchResults: NeshanSearchItem[];
    setSearchResults: (items: NeshanSearchItem[]) => void;
    mapCenter: { lat: number; lng: number } | null;
    setMapCenter: (center: { lat: number; lng: number } | null) => void;
}

export interface NeshanSearchItem {
    title: string;
    address: string;
    neighbourhood?: string;
    region: string;
    type: string;
    category: "place" | "municipal" | "region";
    location: { x: number; y: number };
}

export const useMapStore = create<MapStore>((set) => ({
    selectedSalon: null,
    setSelectedSalon: (salon) => set({ selectedSalon: salon }),
    searchQuery: "",
    setSearchQuery: (q) => set({ searchQuery: q }),
    searchResults: [],
    setSearchResults: (items) => set({ searchResults: items }),
    mapCenter: null,
    setMapCenter: (center) => set({ mapCenter: center }),
}));
