import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Recalcula las animaciones ligadas al scroll cuando cambia la altura de la página
 * (p. ej. al terminar de cargar las fuentes), porque GSAP solo lo hace en load y resize.
 */
export function useScrollTriggerRefresh(): void {
  useEffect(() => {
    let height = document.body.offsetHeight;
    let timeout: number | undefined;

    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => ScrollTrigger.refresh(true), 150);
    });
    observer.observe(document.body);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, []);
}
