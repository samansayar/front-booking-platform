import { NeshanSearchItem } from "@/lib/store/map-store";
import { useQuery } from "@tanstack/react-query";

async function fetchNeshanSearch(
    term: string,
    lat: number,
    lng: number
): Promise<{ count: number; items: NeshanSearchItem[] }> {
    const res = await fetch(
        `/api/v1/neshan/search?term=${encodeURIComponent(term)}&lat=${lat}&lng=${lng}`
    );
    if (!res.ok) throw new Error("Search failed");
    const re =  await res.json();
    return re
}

export function useNeshanSearch(
    term: string,
    location: { lat: number; lng: number } | null
) {
    return useQuery({
        queryKey: ["neshan-search", term, location?.lat, location?.lng],
        queryFn: () => fetchNeshanSearch(term, location!.lat, location!.lng),
        enabled: !!term && term.length >= 2 && !!location,
        staleTime: 1000 * 60 * 5,
    });
}
