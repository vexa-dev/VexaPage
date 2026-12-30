import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export interface StoreState {
  /** 0 = Inventario, 1 = Ventas, 2 = Clientes */
  view: number;
  /** Día señalado en el gráfico de ventas */
  day: number;
  /** Se pidió más leche */
  isOrdered: boolean;
  /** La Sra. Rosa pagó lo que debía */
  isPaid: boolean;
  notice: "" | "order" | "payment";
}

const START: StoreState = { view: 0, day: 6, isOrdered: false, isPaid: false, notice: "" };

/**
 * Recorrido automático por el sistema: el cursor va a cada elemento con `data-tour` de la
 * pantalla, hace clic y el estado cambia a la vez en la laptop y en el celular.
 */
export function useStoreTour() {
  const screenRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef<gsap.core.Timeline>(null);
  const [state, setState] = useState(START);

  useEffect(() => {
    const screen = screenRef.current;
    const cursor = cursorRef.current;
    if (!screen || !cursor) return;
    const ring = cursor.querySelector(".store-click");
    const arrow = cursor.querySelector(".store-arrow");

    const tour = gsap.timeline({ paused: true, repeat: -1 });
    const moveTo = (name: string, seconds = 0.9) => {
      tour.call(() => {
        const target = screen.querySelector(`[data-tour="${name}"]`)?.getBoundingClientRect();
        if (!target) return;
        const box = screen.getBoundingClientRect();
        // Cada eje con su ritmo: el recorrido se curva, como el de una mano
        gsap.to(cursor, {
          x: target.left - box.left + target.width * 0.55,
          duration: seconds,
          ease: "power2.inOut",
        });
        gsap.to(cursor, {
          y: target.top - box.top + target.height * 0.55,
          duration: seconds,
          ease: "sine.inOut",
        });
      });
      tour.to({}, { duration: seconds + 0.12 });
    };
    const click = (change: Partial<StoreState>) => {
      tour
        .to(arrow, { scale: 0.8, duration: 0.09, ease: "power1.out" })
        .fromTo(
          ring,
          { scale: 0.2, opacity: 0.55 },
          { scale: 1, opacity: 0, duration: 0.5, ease: "power2.out" },
        )
        .call(() => setState((state) => ({ ...state, ...change })), undefined, "<")
        .to(arrow, { scale: 1, duration: 0.2, ease: "power2.out" }, "<");
    };
    const wait = (seconds: number) => tour.to({}, { duration: seconds });
    const change = (next: Partial<StoreState>) =>
      tour.call(() => setState((state) => ({ ...state, ...next })));

    gsap.set(cursor, { x: screen.offsetWidth * 0.55, y: screen.offsetHeight * 0.4 });
    tour.set(cursor, { opacity: 1 });
    wait(0.7);
    moveTo("pedir");
    click({ isOrdered: true, notice: "order" });
    wait(1.7);
    change({ notice: "" });
    moveTo("ventas");
    click({ view: 1 });
    wait(0.8);
    moveTo("sabado");
    change({ day: 4 });
    wait(1);
    moveTo("hoy", 0.6);
    change({ day: 6 });
    wait(0.8);
    moveTo("clientes");
    click({ view: 2 });
    wait(0.8);
    moveTo("cobrar");
    click({ isPaid: true, notice: "payment" });
    wait(1.9);
    change({ notice: "" });
    moveTo("inventario");
    click(START);
    wait(0.6);

    tourRef.current = tour;
    return () => {
      tour.kill();
      gsap.killTweensOf(cursor);
    };
  }, []);

  return { state, screenRef, cursorRef, tourRef };
}
