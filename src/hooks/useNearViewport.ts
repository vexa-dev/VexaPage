import { useEffect, useState, type RefObject } from "react";

/**
 * Pasa a `true` (una sola vez) cuando el elemento está a menos de `margin` del viewport.
 * Sirve para diferir fondos CSS, que no admiten loading="lazy".
 */
export function useNearViewport(ref: RefObject<Element | null>, margin = "1200px"): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: `${margin} 0px` },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref, margin]);

  return near;
}
