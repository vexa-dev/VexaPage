import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Objetos alrededor de la laptop: posición final en px respecto al centro de su pantalla. */
const SATELLITES = [
  { src: "/img/about/libreta.webp", alt: "Libreta de conteo manual", x: -200, y: -140, rotation: -12 },
  { src: "/img/about/caja.webp", alt: "Caja de almacén", x: -190, y: 130, rotation: 6 },
  { src: "/img/about/registradora.webp", alt: "Pistola escáner de códigos", x: -10, y: 180, rotation: -6 },
  { src: "/img/about/boleta.webp", alt: "Boleta de venta", x: 180, y: 130, rotation: 14 },
  { src: "/img/about/lapicero.webp", alt: "Lapicero", x: 220, y: -50, rotation: 20 },
];

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Los objetos se separan de la laptop mientras la sección entra en pantalla, sin fijar el scroll.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          mobile: "(max-width: 1023px)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reduced } = context.conditions as Record<string, boolean>;
          const spread = desktop ? 1 : 0.6;
          const items = gsap.utils.toArray<HTMLElement>(".about-satellite");

          gsap.set(items, {
            xPercent: -50,
            yPercent: -50,
            x: (i) => SATELLITES[i].x * spread,
            y: (i) => SATELLITES[i].y * spread,
            rotation: (i) => SATELLITES[i].rotation,
            scale: desktop ? 1 : 0.8,
          });

          if (reduced) return;

          gsap.from(items, {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 0.4,
            opacity: 0,
            ease: "power1.out",
            scrollTrigger: {
              trigger: stageRef.current,
              start: "top 80%",
              end: "center 55%",
              scrub: 0.5,
            },
          });
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden py-20 lg:py-28 bg-[#0A0C0E]"
      id="quienes-somos"
    >
      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white leading-tight tracking-tight">
              Quiénes Somos: Talento Joven, Soluciones Robustas
            </h2>

            <p className="text-slate-400 text-base sm:text-lg mb-8 leading-relaxed">
              En VEXA, somos un equipo de ingenieros en formación apasionados por la arquitectura de
              software. No solo creamos aplicaciones; diseñamos sistemas escalables utilizando las
              herramientas que están definiendo el mercado actual. Creemos que la juventud es
              sinónimo de innovación sin límites y adaptabilidad total.
            </p>

            <div className="space-y-4">
              <div className="flex gap-4 p-3 rounded-xl bg-[#111518] border border-white/10">
                <div className="flex-shrink-0 w-12 h-12 bg-[#498974]/15 border border-[#548D7B]/30 rounded-lg flex items-center justify-center text-[#76A897]">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                  <h3 className="font-bold text-white">Calidad Sin Compromisos</h3>
                  <p className="text-slate-400 text-sm">
                    Cada línea de código es revisada y optimizada para el máximo rendimiento.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-xl bg-[#111518] border border-white/10">
                <div className="flex-shrink-0 w-12 h-12 bg-[#4A788A]/15 border border-[#4A788A]/30 rounded-lg flex items-center justify-center text-[#88B0C0]">
                  <span className="material-symbols-outlined">speed</span>
                </div>
                <div>
                  <h3 className="font-bold text-white">Despliegue Ágil</h3>
                  <p className="text-slate-400 text-sm">
                    Nuestra metodología ágil asegura que tu producto llegue al mercado más rápido.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Laptop con los objetos del negocio alrededor */}
          <div
            ref={stageRef}
            className="relative flex items-center justify-center min-h-[340px] sm:min-h-[440px] lg:min-h-[560px]"
            style={{ perspective: "1200px" }}
          >
            <div
              className="relative w-[340px] sm:w-[420px] lg:w-[480px]"
              style={{
                transform: "rotateX(18deg) rotateY(-22deg) rotateZ(4deg) scale(0.95)",
                transformStyle: "preserve-3d",
              }}
            >
              <img
                src="/img/about/laptop.webp"
                width={1488}
                height={831}
                alt="Laptop con el código de un sistema de VEXA"
                className="w-full h-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.7)]"
                loading="lazy"
                decoding="async"
              />

              <div className="absolute top-[38%] left-1/2 w-0 h-0 pointer-events-none">
                {SATELLITES.map((item) => (
                  <img
                    key={item.src}
                    src={item.src}
                    width={320}
                    height={179}
                    alt={item.alt}
                    className="about-satellite absolute top-0 left-0 max-w-none w-28 sm:w-32 lg:w-36 h-auto drop-shadow-[0_10px_16px_rgba(0,0,0,0.6)]"
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
