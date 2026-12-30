import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TEAM_MEMBERS } from "@/data/team";

gsap.registerPlugin(ScrollTrigger);

/**
 * Objetos del negocio que acaban ordenados en la pantalla de la laptop.
 * `from`: dónde empiezan, en fracción del ancho de la laptop y respecto a su centro.
 */
const RECORDS = [
  {
    src: "/img/about/libreta.webp",
    label: "Inventario",
    detail: "Lo que anotabas a mano",
    from: { x: -0.37, y: -0.23, rotation: -16 },
  },
  {
    src: "/img/about/caja.webp",
    label: "Almacén",
    detail: "Lo que entra y lo que sale",
    from: { x: -0.39, y: 0.2, rotation: 8 },
  },
  {
    src: "/img/about/registradora.webp",
    label: "Códigos",
    detail: "Cada producto, escaneado",
    from: { x: 0.4, y: -0.17, rotation: 18 },
  },
  {
    src: "/img/about/boleta.webp",
    label: "Ventas",
    detail: "Cada boleta, guardada",
    from: { x: 0.37, y: 0.22, rotation: 14 },
  },
];

/** Tamaño del objeto dentro de su fila, respecto a su tamaño suelto */
const FILED_SCALE = 0.42;

export function About() {
  const stageRef = useRef<HTMLDivElement>(null);

  // El JSX ya es el estado final (todo ordenado). Al entrar la sección, los objetos parten
  // sueltos alrededor de la laptop y cada uno va a su fila, sin fijar el scroll.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const mm = gsap.matchMedia(stage);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const laptop = stage.querySelector<HTMLElement>(".about-laptop")!;

      /** Desplazamiento desde la fila del objeto hasta su posición suelta */
      const offset = (item: HTMLElement, axis: "x" | "y", target: number) => {
        let slot = 0;
        for (let el = item.parentElement; el && el !== laptop;) {
          slot += axis === "x" ? el.offsetLeft : el.offsetTop;
          if (el === item.parentElement) {
            slot += (axis === "x" ? el.offsetWidth : el.offsetHeight) / 2;
          }
          el = el.offsetParent as HTMLElement | null;
        }
        const center = (axis === "x" ? laptop.offsetWidth : laptop.offsetHeight) / 2;
        return center + target * laptop.offsetWidth - slot;
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 70%",
          end: "center 55%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .fromTo(
          laptop,
          { rotationX: 18, rotationY: -24, rotationZ: 2 },
          { rotationX: 8, rotationY: -13, rotationZ: 0, duration: 1, ease: "none" },
          0,
        )
        .from(".about-screen", { opacity: 0, duration: 0.25, ease: "none" }, 0.2);

      const labels = gsap.utils.toArray<HTMLElement>(".about-label");
      const checks = gsap.utils.toArray<HTMLElement>(".about-check");
      gsap.utils.toArray<HTMLElement>(".about-object").forEach((item, index) => {
        const { from } = RECORDS[index];
        const start = 0.25 + index * 0.12;
        timeline
          .from(
            item,
            { x: () => offset(item, "x", from.x), duration: 0.38, ease: "sine.inOut" },
            start,
          )
          .from(
            item,
            { y: () => offset(item, "y", from.y), duration: 0.38, ease: "power2.in" },
            start,
          )
          .from(
            item,
            { scale: 1, rotation: from.rotation, duration: 0.38, ease: "power1.in" },
            start,
          )
          .from(labels[index], { opacity: 0, x: -8, duration: 0.1, ease: "none" }, start + 0.29)
          .from(
            checks[index],
            { opacity: 0, scale: 0.4, duration: 0.1, ease: "none" },
            start + 0.33,
          );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="relative isolate overflow-hidden py-20 lg:py-28" id="quienes-somos">
      <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_auto] gap-x-12 xl:gap-x-20 lg:content-center">
        <div className="lg:self-end">
          <h2 className="font-display text-3xl sm:text-4xl xl:text-5xl font-bold mb-6 text-white leading-[1.08] tracking-tight">
            <span className="block">Somos cuatro.</span>
            <span className="block">Hablas directo</span>
            <span className="block">con quien programa.</span>
          </h2>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-[34rem] [text-wrap:pretty]">
            Somos ingenieros de software y de sistemas en formación. Antes de programar vemos cómo
            trabajas hoy, con tu libreta, tus boletas y tu almacén. De ahí sale un sistema que tu
            equipo entiende.
          </p>
        </div>

        {/* Laptop: el código da paso al sistema y los objetos se ordenan en él */}
        <div
          ref={stageRef}
          role="img"
          aria-label="Una libreta, una caja, un lector de códigos y una boleta pasan a ser las secciones de un sistema en la pantalla de una laptop"
          className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center flex justify-center py-10 lg:py-0"
          style={{ perspective: "1400px" }}
        >
          <div
            className="about-laptop @container relative shrink-0 w-[128%] sm:w-[640px] lg:w-[122%]"
            style={{ transform: "rotateY(-13deg) rotateX(8deg)" }}
          >
            <img
              src="/img/about/laptop.webp"
              width={1488}
              height={831}
              alt=""
              className="w-full h-auto"
              loading="lazy"
              decoding="async"
            />

            {/* Encaja con la pantalla de la foto */}
            <div className="absolute left-[23.4%] top-[10.3%] w-[53.1%] h-[60%]">
              <div className="about-screen absolute inset-0 bg-[#0E1215] flex flex-col px-[2cqw] py-[1cqw] divide-y divide-white/10">
                {RECORDS.map((record) => (
                  <span key={record.label} className="flex-1" />
                ))}
              </div>
              <ul className="absolute inset-0 flex flex-col px-[2cqw] py-[1cqw]">
                {RECORDS.map((record) => (
                  <li key={record.label} className="relative flex-1 flex items-center gap-[2cqw]">
                    <span className="relative block w-[9cqw] h-[5cqw] shrink-0">
                      <img
                        src={record.src}
                        width={320}
                        height={179}
                        alt=""
                        className="about-object absolute left-1/2 top-1/2 max-w-none w-[23cqw] h-auto"
                        style={{
                          transform: `translate(-50%, -50%) scale(${FILED_SCALE})`,
                        }}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="about-label leading-tight">
                      <span className="block font-semibold text-white text-[max(0.75rem,2.4cqw)]">
                        {record.label}
                      </span>
                      <span className="hidden sm:block text-slate-400 text-[max(0.7rem,1.8cqw)]">
                        {record.detail}
                      </span>
                    </span>
                    <span className="about-check material-symbols-outlined ml-auto text-[#76A897] text-[max(1rem,3cqw)]">
                      check
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:self-start lg:mt-10">
          <ul className="border-t border-white/10">
            {TEAM_MEMBERS.map((member) => (
              <li
                key={member.name}
                className="grid grid-cols-[7.25rem_1fr] sm:grid-cols-[10rem_1fr] gap-3 py-3 border-b border-white/10 text-sm sm:text-base"
              >
                <span className="font-semibold text-white">{member.name}</span>
                <span className="text-slate-400">{member.task}</span>
              </li>
            ))}
          </ul>
          <a
            href="#equipo"
            className="inline-block mt-4 py-2 font-semibold text-white underline decoration-white/30 decoration-1 underline-offset-8 hover:decoration-[#76A897] hover:decoration-2"
          >
            Conoce al equipo
          </a>
        </div>
      </div>
    </section>
  );
}
