import { useEffect, useState } from "react";

export function useScrollDirection() {
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("up");
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const updateScrollDirection = () => {
      const scrollY = window.scrollY;
      const direction = scrollY > lastScrollY ? "down" : "up";

      if (Math.abs(scrollY - lastScrollY) > 5) {
        setScrollDirection(direction);
        setLastScrollY(scrollY);
      }
    };

    window.addEventListener("scroll", updateScrollDirection, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollDirection);
  }, [lastScrollY]);

  return scrollDirection;
}
