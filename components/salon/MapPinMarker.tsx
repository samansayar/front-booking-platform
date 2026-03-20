// components/salon/location/MapPinMarker.tsx
type MapPinMarkerProps = {
    size?: number;
    color?: string;
};

export function MapPinMarker({ size = 32, color = "#6366f1" }: MapPinMarkerProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M16 2C9.373 2 4 7.373 4 14c0 9.333 12 24 12 24S28 23.333 28 14C28 7.373 22.627 2 16 2Z"
                fill={color}
            />
            <circle cx="16" cy="14" r="5" fill="white" />
        </svg>
    );
}
