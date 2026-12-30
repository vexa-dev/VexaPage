import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LaptopScreen } from "../components/store/LaptopScreen";
import { PhoneScreen } from "../components/store/PhoneScreen";
import { useStoreTour } from "../components/store/useStoreTour";

gsap.registerPlugin(ScrollTrigger);

/** Dónde va la marca de cada línea en la foto de la libreta, en % del ancho y del alto */
const TICKS = [
  [9.6, 24.2],
  [10, 33.8],
  [10.4, 43.8],
  [10.8, 54],
  [11.4, 64.4],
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
  const { state, screenRef, cursorRef, tourRef } = useStoreTour();

  // El JSX ya es el estado final. Al entrar la escena, la laptop y el celular suben y cada línea
  // de la libreta se marca y aparece en la pantalla. Después, un cursor recorre el sistema.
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
          start: "top 92%",
          end: () => (window.innerWidth < 768 ? "center 58%" : "center 74%"),
          scrub: 0.6,
        },
      });

      timeline
        .from(".about-notebook", { rotation: -13, yPercent: 10, duration: 1 }, 0)
        .from(".about-laptop", { yPercent: 16, duration: 0.7, ease: "power2.out" }, 0)
        .from(".about-laptop", { opacity: 0, duration: 0.2 }, 0)
        .from(".about-phone", { yPercent: 42, rotation: 9, duration: 0.8, ease: "power2.out" }, 0.1)
        .from(".about-phone", { opacity: 0, duration: 0.2 }, 0.1);

      const rows = gsap.utils.toArray<HTMLElement>(".about-row");
      gsap.utils.toArray<SVGPathElement>(".about-tick").forEach((tick, index) => {
        const start = 0.4 + index * 0.1;
        timeline
          .from(tick, { strokeDashoffset: 1, duration: 0.07 }, start)
          .from(tick, { opacity: 0, duration: 0.01 }, start)
          .from(rows[index], { opacity: 0, y: 10, duration: 0.1 }, start + 0.05);
      });

      // El cursor solo trabaja mientras la escena está a la vista
      ScrollTrigger.create({
        trigger: figure,
        start: () => (window.innerWidth < 768 ? "center 60%" : "center 76%"),
        end: "bottom 12%",
        onToggle: ({ isActive }) => {
          if (isActive) tourRef.current?.play();
          else tourRef.current?.pause();
        },
      });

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
  }, [tourRef]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden py-20 lg:pt-24 lg:pb-32"
      id="quienes-somos"
    >
      <div className="max-w-7xl mx-auto px-6 w-full ">
        <div
          ref={textRef}
          className="grid gap-6 lg:grid-cols-[1fr_minmax(0,27rem)] lg:gap-10 lg:items-end"
        >
          <h2
            aria-label={TITLE}
            className="font-display text-[1.7rem] min-[390px]:text-3xl sm:text-4xl xl:text-[2.75rem] font-bold text-white leading-[1.2] sm:leading-[1.2] xl:leading-[1.2] tracking-tight"
          >
            <span className="about-line block xl:inline">Primero entendemos </span>
            <span className="about-line block xl:inline">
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
          <div>
            <p className="text-white text-lg leading-relaxed max-w-[32rem] mb-3 [text-wrap:pretty]">
              <Words
                text={
                  "Somos VEXA, un equipo de ingenieros de software y\u00a0de sistemas en formación."
                }
              />
            </p>
            <p className="text-slate-300 text-base leading-relaxed max-w-[32rem] [text-wrap:pretty]">
              <Words text="Revisamos contigo cómo llevas hoy el inventario y las ventas, aunque sea en *una libreta.* Con eso armamos *un sistema que tu equipo entiende.*" />
            </p>
          </div>
        </div>

        {/* Las estrellas del fondo dibujan dos llaves a los lados (StarLogo.tsx la busca por su id) */}
        <div
          ref={figureRef}
          id="quienes-somos-imagen"
          role="img"
          aria-label="El inventario de una bodega escrito a mano en una libreta y, a su lado, el mismo inventario en un sistema que se usa desde la laptop y el celular"
          className="relative mx-auto mt-16 lg:mt-14 w-[84%] md:w-[80%] xl:w-[84%] max-w-[60rem] [@media(min-height:960px)]:max-w-[66rem] aspect-[1/1.93] md:aspect-[1000/546]"
        >
          <div className="about-notebook absolute left-0 top-0 w-[62%] md:top-[5%] md:w-[28.5%] md:-rotate-3">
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
              {TICKS.map(([x, y]) => (
                <path
                  key={y}
                  className="about-tick"
                  d={`M${x} ${y} q1.1 .7 1.7 2 q1.5 -3.2 4.6 -5`}
                  pathLength={1}
                  strokeDasharray={1}
                />
              ))}
            </svg>
          </div>

          <div className="about-laptop absolute bottom-0 -left-[9%] w-[118%] md:left-[19.5%] md:w-[63%]">
            <img
              src="/img/about/laptop-sistema.webp"
              width={1240}
              height={1073}
              alt=""
              className="w-full h-auto"
              loading="lazy"
              decoding="async"
            />
            {/* Encaja con la pantalla de la imagen */}
            <div className="@container absolute left-[8.35%] top-[2.12%] w-[83.31%] h-[60.92%] overflow-hidden rounded-md">
              <LaptopScreen state={state} screenRef={screenRef} cursorRef={cursorRef} />
            </div>
          </div>

          <div className="about-phone @container absolute right-0 top-[6%] w-[41%] rotate-2 md:top-auto md:bottom-0 md:w-[20.5%] aspect-[480/975]">
            <span className="absolute inset-[3cqw] rounded-[14cqw] shadow-[-10px_18px_34px_4px_rgb(0_0_0/.55)]" />
            <img
              src="/img/about/celular.webp"
              width={480}
              height={975}
              alt=""
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              decoding="async"
            />
            <PhoneScreen state={state} />
          </div>
        </div>
      </div>
    </section>
  );
}
