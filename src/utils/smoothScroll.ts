import { ScrollTrigger } from "gsap/ScrollTrigger";

const NAV_HEIGHT = 70;

function easeInOutCubic(t: number, b: number, c: number, d: number): number {
  t /= d / 2;
  if (t < 1) return (c / 2) * t * t * t + b;
  t -= 2;
  return (c / 2) * (t * t * t + 2) + b;
}

/**
 * Calcula la posición de scroll para una sección. Si está fijada con ScrollTrigger (Servicios),
 * va al 16 % del recorrido, donde la primera tarjeta ya apareció por completo.
 */
export function getTargetScrollPosition(target: HTMLElement, offset = NAV_HEIGHT): number {
  if (target.id === "inicio") return 0;

  const pinned = ScrollTrigger.getAll().find((st) => st.trigger === target && Boolean(st.vars.pin));
  if (pinned) return Math.round(pinned.start + (pinned.end - pinned.start) * 0.16);

  const rect = target.getBoundingClientRect();
  return Math.max(0, rect.top + window.scrollY - offset);
}

/** Scroll animado con easing cúbico, compensando la altura del header fijo. */
export function smoothScrollTo(target: HTMLElement, offset = NAV_HEIGHT): void {
  const startPosition = window.scrollY;
  const targetPosition = getTargetScrollPosition(target, offset);
  const distance = targetPosition - startPosition;

  // Si ya estamos prácticamente en esa posición, no hacer nada
  if (Math.abs(distance) < 5) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: targetPosition, behavior: "instant" });
    return;
  }

  const duration = Math.min(850, Math.max(450, Math.abs(distance) * 0.35));
  let startTime: number | null = null;
  let rafId: number;

  const cancelEvents = ["wheel", "touchstart", "keydown", "mousedown"] as const;
  const onUserInterrupt = () => {
    cancelAnimationFrame(rafId);
    cancelEvents.forEach((ev) => window.removeEventListener(ev, onUserInterrupt));
  };
  cancelEvents.forEach((ev) =>
    window.addEventListener(ev, onUserInterrupt, { passive: true, once: true }),
  );

  function step(currentTime: number) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const nextY = easeInOutCubic(
      Math.min(timeElapsed, duration),
      startPosition,
      distance,
      duration,
    );

    window.scrollTo({
      top: nextY,
      behavior: "instant",
    });

    if (timeElapsed < duration) {
      rafId = requestAnimationFrame(step);
    } else {
      cancelEvents.forEach((ev) => window.removeEventListener(ev, onUserInterrupt));
    }
  }

  rafId = requestAnimationFrame(step);
}

/**
 * Lleva la vista a un elemento de forma instantánea o con scroll suave inteligente.
 */
export function scrollToElement(target: HTMLElement, { instant = false } = {}): void {
  if (instant) {
    const top = getTargetScrollPosition(target);
    window.scrollTo({ top, behavior: "instant" });
  } else {
    smoothScrollTo(target);
  }
}
