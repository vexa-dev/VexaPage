import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lo mismo que está escrito a mano en la foto de la libreta, ya dentro del sistema.
 * `tick`: dónde va la marca de cada línea en la foto (en % del ancho y del alto).
 */
const PRODUCTS = [
  { name: "Arroz", unit: "5 kg", stock: 12, tick: [9.6, 24.2] },
  { name: "Aceite", unit: "1 L", stock: 8, tick: [10, 33.8] },
  { name: "Azúcar", unit: "1 kg", stock: 20, tick: [10.4, 43.8] },
  { name: "Leche", unit: "en lata", stock: 3, isLow: true, tick: [10.8, 54] },
  { name: "Fideos", unit: "paquete", stock: 15, tick: [11.4, 64.4] },
];

const TITLE = "Primero entendemos tu negocio, después programamos";
const TYPED = "después programamos";

/** Cada palabra por separado, para iluminarlas una a una. Lo que va entre asteriscos se destaca */
function Words({ text }: { text: string }) {
  let isStrong = false;
  return text.split(" ").map((word, index) => {
    if (word.startsWith("*")) isStrong = true;
    const className = isStrong ? "about-word text-[#8FC0AF] font-medium" : "about-word";
    if (/\*\W?$/.test(word)) isStrong = false;
    return (
      <Fragment key={index}>
        {index > 0 && " "}
        <span className={className}>{word.replaceAll("*", "")}</span>
      </Fragment>
    );
  });
}

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);

  // El JSX ya es el estado final. Al entrar la sección, el celular sube junto a la libreta y
  // cada línea escrita a mano se marca y aparece en la pantalla, sin fijar el scroll.
  useEffect(() => {
    const figure = figureRef.current;
    const text = textRef.current;
    const caret = text?.querySelector<HTMLElement>(".about-caret");
    if (!figure || !text || !caret) return;

    const mm = gsap.matchMedia(sectionRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: figure,
          start: "top 85%",
          end: "center 52%",
          scrub: 0.6,
        },
      });

      timeline
        .from(".about-notebook", { rotation: -11, yPercent: 7, duration: 1 }, 0)
        .from(
          ".about-phone",
          { yPercent: 34, xPercent: 8, rotation: 8, duration: 0.6, ease: "power2.out" },
          0,
        )
        .from(".about-phone", { opacity: 0, duration: 0.16 }, 0);

      const rows = gsap.utils.toArray<HTMLElement>(".about-row");
      gsap.utils.toArray<SVGPathElement>(".about-tick").forEach((tick, index) => {
        const start = 0.4 + index * 0.1;
        timeline
          .from(tick, { strokeDashoffset: 1, duration: 0.07 }, start)
          .from(tick, { opacity: 0, duration: 0.01 }, start)
          .from(rows[index], { opacity: 0, y: 10, duration: 0.1 }, start + 0.05);
      });
      timeline.from(".about-debt", { opacity: 0, duration: 0.08 }, 0.92);

      // El título: se subraya "tu negocio" a lapicero y "después programamos" se escribe a máquina
      const letters = gsap.utils.toArray<HTMLElement>(".about-letter");
      const typing = { count: 0 };
      const type = () => {
        const count = Math.round(typing.count);
        letters.forEach((letter, index) => (letter.style.opacity = index < count ? "" : "0"));
        const last = letters[count - 1];
        gsap.set(caret, { x: last ? last.offsetLeft + last.offsetWidth : 0 });
      };
      type();
      gsap
        .timeline({ scrollTrigger: { trigger: text, start: "top 78%", once: true } })
        .from(".about-line", { opacity: 0.15, duration: 0.5, stagger: 0.18, ease: "power1.out" })
        .from(".about-underline", { opacity: 0, duration: 0.01 }, 0.5)
        .from(
          ".about-underline",
          { strokeDashoffset: 1, duration: 0.55, ease: "power1.inOut" },
          0.5,
        )
        .set(caret, { opacity: 1 }, 0.75)
        .to(typing, { count: letters.length, duration: 0.95, ease: "none", onUpdate: type }, 0.95)
        .from(".about-word", { opacity: 0.22, duration: 0.45, stagger: 0.028, ease: "none" }, 0.9)
        .to(caret, { opacity: 0, duration: 0.01, repeat: 5, yoyo: true, repeatDelay: 0.4 }, 2.2)
        .set(caret, { opacity: 0 });

      return () => letters.forEach((letter) => (letter.style.opacity = ""));
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden py-20 lg:py-32"
      id="quienes-somos"
    >
      <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-x-12 xl:gap-x-20 gap-y-16 lg:items-center">
        <div ref={textRef}>
          <h2
            aria-label={TITLE}
            className="font-display text-[1.7rem] min-[390px]:text-3xl sm:text-4xl xl:text-[2.75rem] font-bold mb-7 text-white leading-[1.2] sm:leading-[1.2] xl:leading-[1.2] tracking-tight"
          >
            <span className="about-line block">Primero entendemos</span>
            <span className="about-line block">
              <span className="relative inline-block">
                tu negocio,
                <svg
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute left-0 -z-10 -bottom-[0.14em] h-[0.24em] w-[96%] overflow-visible"
                  fill="none"
                  stroke="#548D7B"
                  strokeLinecap="round"
                >
                  <path
                    className="about-underline"
                    d="M2 7.5C38 3.5 92 2.2 197 4.2C150 5 104 7 62 10.4"
                    strokeWidth={2.6}
                    pathLength={1}
                    strokeDasharray={1}
                  />
                </svg>
              </span>
            </span>
            <span className="relative block w-fit text-[#76A897]">
              {Array.from(TYPED).map((letter, index) => (
                <span key={index} className="about-letter">
                  {letter}
                </span>
              ))}
              <span className="about-caret absolute left-[0.06em] top-[0.14em] h-[0.92em] w-[0.07em] bg-[#8FC0AF] opacity-0" />
            </span>
          </h2>
          <p className="text-white text-lg md:text-xl leading-relaxed max-w-[32rem] mb-4 [text-wrap:pretty]">
            <Words
              text={
                "Somos VEXA, un equipo de ingenieros de software y\u00a0de sistemas en formación."
              }
            />
          </p>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-[32rem] [text-wrap:pretty]">
            <Words text="Revisamos contigo cómo llevas hoy el inventario y las ventas, aunque sea en *una libreta.* Con eso armamos *un sistema que tu equipo entiende.*" />
          </p>
        </div>

        {/* Las estrellas del fondo dibujan dos llaves a los lados (StarLogo.tsx la busca por su id) */}
        <div
          ref={figureRef}
          id="quienes-somos-imagen"
          role="img"
          aria-label="Una libreta con el inventario de una bodega escrito a mano y, a su lado, los mismos productos en un sistema abierto en el celular"
          className="@container relative mx-auto w-[78%] max-w-[31.5rem] aspect-[1/1.02]"
        >
          <div className="about-notebook absolute left-0 top-0 w-[66%]">
            <img
              src="/img/about/libreta-inventario.webp"
              width={720}
              height={960}
              alt=""
              className="w-full h-auto"
              loading="lazy"
              decoding="async"
            />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              fill="none"
              stroke="#2C7358"
              strokeWidth={0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {PRODUCTS.map(({ name, tick: [x, y] }) => (
                <path
                  key={name}
                  className="about-tick"
                  d={`M${x} ${y} q1.1 .7 1.7 2 q1.5 -3.2 4.6 -5`}
                  pathLength={1}
                  strokeDasharray={1}
                />
              ))}
            </svg>
          </div>

          <div
            className="about-phone @container absolute right-0 bottom-0 w-[43%] aspect-[480/975]"
            style={{ transform: "rotate(-3deg)" }}
          >
            <span className="absolute inset-[3cqw] rounded-[14cqw] shadow-[-10px_18px_34px_4px_rgb(0_0_0/.6)]" />
            <img
              src="/img/about/celular.webp"
              width={480}
              height={975}
              alt=""
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-[4cqw] rounded-[11cqw] overflow-hidden bg-[#F4F5F2] text-[#16201C] px-[6cqw] pt-[4.5cqw] pb-[6cqw] flex flex-col text-[5.6cqw] leading-none">
              <div className="flex items-center justify-between text-[4.4cqw] font-semibold">
                <span>8:15</span>
                <span className="absolute left-1/2 -translate-x-1/2 w-[4.6cqw] h-[4.6cqw] rounded-full bg-black" />
                <span className="w-[8cqw] h-[4cqw] rounded-[1.2cqw] border-[.5cqw] border-current p-[.5cqw]">
                  <span className="block h-full w-3/4 rounded-[.4cqw] bg-current" />
                </span>
              </div>
              <p className="mt-[8cqw] font-display font-bold text-[10cqw] tracking-tight">
                Inventario
              </p>
              <p className="mt-[2cqw] text-[5cqw] text-[#5B6862]">Lunes, 5 productos</p>
              <p className="mt-[5cqw] rounded-[3cqw] bg-[#E4E8E3] px-[4cqw] py-[3.4cqw] text-[5cqw] text-[#5B6862]">
                Buscar producto
              </p>
              <ul className="mt-[2.5cqw] flex-1 flex flex-col divide-y divide-[#16201C]/10">
                {PRODUCTS.map(({ name, unit, stock, isLow }) => (
                  <li key={name} className="about-row flex-1 flex items-center justify-between">
                    <span>
                      <span className="block font-semibold text-[6.2cqw]">{name}</span>
                      <span
                        className={`block mt-[1.6cqw] text-[4.6cqw] ${isLow ? "font-semibold text-[#B3261E]" : "text-[#5B6862]"}`}
                      >
                        {isLow ? "Queda poco" : unit}
                      </span>
                    </span>
                    <span className="flex items-center gap-[3cqw]">
                      {isLow && (
                        <span className="rounded-full bg-[#2F5A4C] text-white font-semibold text-[4.8cqw] px-[4cqw] py-[2.4cqw]">
                          Pedir
                        </span>
                      )}
                      <span className="font-bold text-[7.4cqw] tabular-nums">{stock}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="about-debt mt-[2cqw] rounded-[4cqw] bg-[#DCE8E1] px-[4cqw] py-[4cqw] flex items-center justify-between">
                <span>
                  <span className="block text-[4.6cqw] text-[#44534C]">Por cobrar</span>
                  <span className="block mt-[1.6cqw] font-semibold">Sra. Rosa</span>
                </span>
                <span className="font-bold text-[6.4cqw]">S/ 18.50</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
