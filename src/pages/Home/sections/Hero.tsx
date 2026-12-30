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
      className="relative min-h-screen flex flex-col justify-center md:justify-end pt-20 md:pt-24 pb-24 md:pb-28 overflow-hidden"
      id="inicio"
    >
      {/* Estrellas que forman la V y el cielo de toda la página: lienzo fijo, detrás de todo */}
      {mode === "stars" && (
        <Suspense fallback={null}>
          <StarLogo slotRef={slotRef} onUnavailable={showStill} />
        </Suspense>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <div
          ref={slotRef}
          className={`mx-auto mb-8 md:mb-6 h-[clamp(10rem,min(34svh,calc(100svh-29.5rem)),19rem)] md:h-[clamp(11rem,calc(100svh-25.5rem),34rem)] xl:h-[clamp(11rem,calc(100svh-23.5rem),34rem)] aspect-[650/530] max-w-full touch-pan-y ${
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
        <div className="grid md:grid-cols-[1fr_minmax(0,23rem)] gap-6 md:gap-12 md:items-end">
          <h1 className="hero-enter [--enter-delay:60ms] font-display text-4xl min-[380px]:text-[2.625rem] sm:text-5xl md:text-[2.5rem] lg:text-6xl font-bold leading-[1.02] tracking-[-0.035em] text-white">
            {/* Cortes de línea a mano para que ninguna acabe en "a" o "de" */}
            <span className="block xl:inline">Software </span>
            <span className="block xl:inline">a la medida </span>
            <span className="block">de tu negocio</span>
          </h1>
          <div>
            <p className="hero-enter [--enter-delay:120ms] text-slate-300 text-base md:text-lg leading-relaxed mb-6">
              Hacemos páginas web, apps y sistemas de inventario y personal. La consultoría para
              empezar es gratis.
            </p>
            <div
              id="hero-actions"
              className="hero-enter [--enter-delay:180ms] flex flex-wrap items-center text-sm min-[380px]:text-base gap-x-5 sm:gap-x-6 gap-y-3"
            >
              <a
                className="group inline-flex items-center gap-2 rounded-full bg-[#3B705F] hover:bg-[#2F5A4C] py-3.5 pl-5 pr-4 sm:pl-6 sm:pr-5 font-bold text-white"
                href="#contacto"
              >
                Cuéntanos tu idea
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-xl transition-transform group-hover:translate-x-1"
                >
                  arrow_forward
                </span>
              </a>
              <a
                className="py-3 font-semibold text-white underline decoration-white/30 decoration-1 underline-offset-8 hover:decoration-[#76A897] hover:decoration-2"
                href="#portafolio"
              >
                Ver proyectos
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
