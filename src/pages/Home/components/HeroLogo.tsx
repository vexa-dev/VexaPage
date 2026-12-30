import { lazy, Suspense, useEffect, useState } from "react";

const MetallicPaint = lazy(() => import("@/components/animations/MetallicPaint"));

/**
 * Logo de la portada. Primero se ve una imagen fija (el primer fotograma del efecto) y, cuando
 * la página ya cargó y el navegador está libre, el metal animado ocupa su lugar.
 */
export function HeroLogo() {
  const [animate, setAnimate] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let idle: number | undefined;
    let timeout: number | undefined;
    const start = () => setAnimate(true);
    const schedule = () => {
      // Deja terminar la entrada antes de preparar WebGL
      timeout = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = requestIdleCallback(start, { timeout: 2000 });
        else start();
      }, 700);
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timeout);
      if (idle !== undefined) cancelIdleCallback(idle);
    };
  }, []);

  return (
    <div className="relative h-48 w-48 md:h-72 md:w-72">
      <img
        src="/img/vexa-metal.webp"
        width={576}
        height={576}
        alt=""
        fetchPriority="high"
        className={`h-full w-full transition-opacity duration-300 delay-300 ${ready ? "opacity-0" : ""}`}
      />
      {animate && (
        <Suspense fallback={null}>
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
          >
            <MetallicPaint
              reliefSrc="/img/vexa-relieve.webp"
              onReady={() => setReady(true)}
              seed={42}
              scale={3.5}
              liquid={0.75}
              speed={0.25}
              brightness={1.85}
              contrast={0.6}
              patternSharpness={1.0}
              waveAmplitude={0.8}
              noiseScale={0.4}
              chromaticSpread={1.1}
              tintColor="#76A897"
              lightColor="#FFFFFF"
              darkColor="#0A0C0E"
              mouseAnimation={false}
            />
          </div>
        </Suspense>
      )}
    </div>
  );
}
