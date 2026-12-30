import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import type { StarLogoProps } from "@/components/animations/StarLogo";

/** Ocupa el lugar de la V animada si su archivo no se puede descargar */
function MissingStarLogo({ onUnavailable }: StarLogoProps) {
  useEffect(onUnavailable, [onUnavailable]);
  return null;
}

const StarLogo = lazy<ComponentType<StarLogoProps>>(() =>
  import("@/components/animations/StarLogo").catch(() => ({ default: MissingStarLogo })),
);

export function Hero() {
  const slotRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"loading" | "stars" | "still">("loading");
  const showStill = useCallback(() => setMode("still"), []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(reduced ? "still" : "stars");
  }, []);

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center pt-20 pb-16 lg:pt-24 lg:pb-20 overflow-hidden"
      id="inicio"
    >
      {/* Estrellas que forman la V y el cielo de toda la página: lienzo fijo, detrás de todo */}
      {mode === "stars" && (
        <Suspense fallback={null}>
          <StarLogo slotRef={slotRef} onUnavailable={showStill} />
        </Suspense>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center w-full">
        <div
          ref={slotRef}
          className={`mx-auto mb-6 h-[clamp(12rem,33svh,17rem)] md:h-[clamp(11rem,calc(100svh-29rem),27rem)] aspect-[650/530] max-w-full touch-pan-y ${
            mode === "stars" ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          {/* Sin animación (movimiento reducido o sin WebGL) */}
          {mode === "still" && (
            <img
              src="/img/vexa-estrellas.webp"
              alt=""
              className="h-full w-full scale-[1.16] object-contain relative -z-10"
            />
          )}
        </div>
        <h1 className="hero-enter [--enter-delay:60ms] font-display text-3xl md:text-5xl font-extrabold mb-6 leading-tight max-w-4xl mx-auto text-white">
          VEXA: <span className="text-[#76A897]">Innovación</span>
          <br />
          en Software a tu Medida
        </h1>
        <p className="hero-enter [--enter-delay:120ms] text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Especialistas en el desarrollo de experiencias web premium, aplicaciones móviles de alto
          rendimiento y sistemas robustos de gestión de inventarios para impulsar tu crecimiento.
        </p>
        <div
          id="hero-actions"
          className="hero-enter [--enter-delay:180ms] flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            className="w-full sm:w-auto px-8 py-4 bg-[#3B705F] hover:bg-[#2F5A4C] text-white font-bold rounded-xl border border-transparent"
            href="#contacto"
          >
            Solicitar Cotización
          </a>
          <a
            className="w-full sm:w-auto px-8 py-4 bg-[#111518] hover:bg-[#161B20] text-white font-bold rounded-xl border border-white/10 hover:border-white/20"
            href="#servicios"
          >
            Explorar Servicios
          </a>
        </div>
      </div>
    </section>
  );
}
