// hooks/useUserLocation.ts
import { useState, useCallback, useRef } from "react";

interface UserLocation {
    lat: number;
    lng: number;
}

type LocationError =
    | "PERMISSION_DENIED"
    | "POSITION_UNAVAILABLE"
    | "TIMEOUT"
    | "UNSUPPORTED";

interface UseUserLocationReturn {
    location: UserLocation | null;
    error: LocationError | null;
    loading: boolean;
    requestLocation: () => void;
}

const MAX_RETRIES = 3;

export function useUserLocation(): UseUserLocationReturn {
    const [location, setLocation] = useState<UserLocation | null>(null);
    const [error, setError] = useState<LocationError | null>(null);
    const [loading, setLoading] = useState(false);
    const retryCountRef = useRef(0);

    const requestLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setError("UNSUPPORTED");
            return;
        }

        setLoading(true);
        setError(null);

        const attemptLocation = () => {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setLocation({
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    });
                    setLoading(false);
                    retryCountRef.current = 0;
                },
                (err) => {
                    // کد ۲ یعنی POSITION_UNAVAILABLE — retry کن
                    if (err.code === 2 && retryCountRef.current < MAX_RETRIES) {
                        retryCountRef.current += 1;
                        setTimeout(attemptLocation, 2000);
                        return;
                    }

                    setLoading(false);
                    retryCountRef.current = 0;

                    switch (err.code) {
                        case 1:
                            setError("PERMISSION_DENIED");
                            break;
                        case 2:
                            setError("POSITION_UNAVAILABLE");
                            break;
                        case 3:
                            setError("TIMEOUT");
                            break;
                        default:
                            setError("POSITION_UNAVAILABLE");
                    }
                },
                {
                    enableHighAccuracy: false,
                    timeout: 8000,
                    maximumAge: 60000,
                }
            );
        };

        attemptLocation();
    }, []);

    return { location, error, loading, requestLocation };
}
