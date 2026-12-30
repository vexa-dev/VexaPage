import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Altura del viewport en la que va la punta de la línea y se encienden los iconos. */
const LINE_POSITION = "65%";

interface Service {
  id: string;
  icon: string;
  badge?: string;
  title: string;
  description: string;
  tags: string[];
  visual: ReactNode;
}

function Bar({ className }: { className: string }) {
  return <div className={`h-1.5 rounded-full ${className}`} />;
}

function ConsultingVisual() {
  return (
    <div className="h-full flex gap-3 p-4">
      <div className="flex-1 bg-white/5 rounded-lg border border-white/10 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/25 flex items-center justify-center">
          <span className="material-symbols-outlined text-xl text-[#76A897]">search</span>
        </div>
        <Bar className="w-1/2 bg-white/25" />
      </div>
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex-1 bg-primary/20 rounded-lg border border-primary/40 flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl text-[#76A897]">trending_up</span>
        </div>
        <div className="flex-1 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl text-white/40">lightbulb</span>
        </div>
      </div>
    </div>
  );
}

function WebVisual() {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10 bg-white/5">
        <div className="w-2 h-2 rounded-full bg-white/25" />
        <div className="w-2 h-2 rounded-full bg-white/25" />
        <div className="w-2 h-2 rounded-full bg-white/25" />
      </div>
      <div className="flex-1 flex flex-col gap-4 p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/50" />
          <div className="flex-1 flex flex-col gap-2">
            <Bar className="w-full bg-white/20" />
            <Bar className="w-2/3 bg-white/10" />
          </div>
        </div>
        <div className="flex-1 flex gap-2">
          <div className="flex-1 rounded-md bg-primary/20 border border-primary/30" />
          <div className="flex-1 rounded-md bg-white/10 border border-white/5" />
          <div className="flex-1 rounded-md bg-white/10 border border-white/5" />
        </div>
      </div>
    </div>
  );
}

function MobileVisual() {
  return (
    <div className="h-full flex items-center justify-center py-3">
      <div className="relative h-full aspect-[1/2] rounded-2xl border-4 border-[#2A323A] bg-[#0A0C0E] p-2 pt-5 flex flex-col gap-2">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-2.5 bg-[#2A323A] rounded-b-lg" />
        <div className="flex items-center justify-between">
          <Bar className="w-8 bg-white/25" />
          <div className="w-3.5 h-3.5 rounded-full bg-primary/60" />
        </div>
        <div className="flex-1 rounded-md bg-primary/30" />
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-7 rounded-md bg-white/10" />
          <div className="h-7 rounded-md bg-white/10" />
        </div>
      </div>
    </div>
  );
}

function InventoryVisual() {
  return (
    <div className="h-full flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between px-2 pb-1">
        <Bar className="w-16 bg-white/30" />
        <Bar className="w-8 bg-primary/70" />
      </div>
      {["w-full", "w-3/4", "w-5/6"].map((width, index) => (
        <div
          key={width}
          className="flex-1 flex items-center gap-3 px-3 rounded-lg bg-white/5 border border-white/10"
        >
          <div
            className={`w-4 h-4 rounded-sm flex-shrink-0 ${index === 0 ? "bg-primary/60" : "bg-white/15"}`}
          />
          <div className="flex-1">
            <Bar className={`${width} bg-white/20`} />
          </div>
          <Bar className="w-8 bg-white/30" />
        </div>
      ))}
    </div>
  );
}

function StaffVisual() {
  return (
    <div className="h-full grid grid-cols-2 gap-3 p-4">
      {[true, false].map((highlighted) => (
        <div
          key={String(highlighted)}
          className="bg-white/5 border border-white/10 rounded-lg flex flex-col items-center justify-center gap-3 px-4"
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              highlighted
                ? "bg-primary/25 border-2 border-primary/50 text-[#76A897]"
                : "bg-white/5 text-white/40"
            }`}
          >
            <span className="material-symbols-outlined text-2xl">person</span>
          </div>
          <Bar className="w-full bg-white/20" />
          <Bar className="w-2/3 bg-white/10" />
        </div>
      ))}
    </div>
  );
}

const SERVICES: Service[] = [
  {
    id: "consultoria",
    icon: "lightbulb",
    badge: "Gratuito para cualquier servicio",
    title: "Consultoría en Transformación Digital",
    description:
      "Te ayudamos a entender qué software necesitas para hacer crecer tu negocio. Te guiamos en el proceso estratégico para asegurar que la tecnología sea una inversión rentable y no un gasto.",
    tags: ["Estrategia", "Análisis", "Innovación"],
    visual: <ConsultingVisual />,
  },
  {
    id: "web",
    icon: "web",
    title: "Desarrollo de Páginas Web",
    description:
      "Creamos experiencias digitales atractivas y funcionales con la mejor tecnología. Landing pages, portafolios interactivos y sitios corporativos optimizados para una máxima conversión.",
    tags: ["Next.js", "React", "Tailwind CSS"],
    visual: <WebVisual />,
  },
  {
    id: "mobile",
    icon: "smartphone",
    title: "Desarrollo de Apps Móviles",
    description:
      "Llevamos tu modelo de negocio directo al bolsillo de tus clientes. Aplicaciones nativas e híbridas para iOS y Android con rendimiento superior y animaciones fluidas.",
    tags: ["React Native", "Swift / Kotlin", "Firebase"],
    visual: <MobileVisual />,
  },
  {
    id: "inventario",
    icon: "inventory",
    title: "Sistema de Gestión de Inventario",
    description:
      "Optimiza el control de tus productos y recursos. Desarrollamos plataformas robustas y personalizadas que te brindan una visibilidad completa de tu stock y transacciones en tiempo real.",
    tags: ["Java", "React", "REST APIs"],
    visual: <InventoryVisual />,
  },
  {
    id: "personal",
    icon: "groups",
    title: "Sistema de Gestión de Personal",
    description:
      "Automatiza y centraliza la administración de tus equipos. Soluciones eficientes para control de asistencias, planillas, perfiles profesionales y evaluación de métricas corporativas.",
    tags: ["Dashboards", "SpringBoot", "MySQL"],
    visual: <StaffVisual />,
  },
];

export function Services() {
  const timelineRef = useRef<HTMLOListElement>(null);

  // El JSX ya es el estado final: con prefers-reduced-motion no se anima nada y se ve completo.
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    const mm = gsap.matchMedia(timeline);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".timeline-progress", {
        scaleY: 0,
        ease: "none",
        scrollTrigger: {
          trigger: timeline,
          start: `top ${LINE_POSITION}`,
          end: `bottom ${LINE_POSITION}`,
          scrub: 0.3,
        },
      });

      gsap.utils.toArray<HTMLElement>(".timeline-step").forEach((step) => {
        gsap.from(step.querySelectorAll(".timeline-reveal"), {
          opacity: 0,
          y: 32,
          duration: 0.7,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: step, start: "top 82%", once: true },
        });

        gsap.from(step.querySelector(".timeline-icon-lit"), {
          opacity: 0,
          duration: 0.35,
          scrollTrigger: {
            trigger: step.querySelector(".timeline-icon"),
            start: `center ${LINE_POSITION}`,
            toggleActions: "play none none reverse",
          },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="servicios" className="relative py-20 lg:py-28 bg-[#0A0C0E]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 lg:mb-20">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-white leading-tight">
            Nuestros
            <br /> <span className="text-[#76A897]">Servicios Estrella</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
            Descubre cómo podemos potenciar tu negocio a través de nuestras soluciones tecnológicas
            a medida, diseñadas para escalar y optimizar tus recursos.
          </p>
        </div>

        <ol ref={timelineRef} className="relative max-w-5xl mx-auto">
          {/* Línea: a la izquierda en móvil, centrada desde md */}
          <li
            aria-hidden="true"
            className="absolute inset-y-0 left-5 md:left-1/2 w-0.5 -ml-px bg-white/10 rounded-full"
          >
            <div className="timeline-progress h-full w-full origin-top bg-primary rounded-full" />
          </li>

          {SERVICES.map((service, index) => {
            const imageFirst = index % 2 === 0;
            return (
              <li
                key={service.id}
                className="timeline-step relative [&:not(:last-child)]:mb-16 md:[&:not(:last-child)]:mb-24 pl-14 md:pl-0 grid md:grid-cols-2 gap-6 md:gap-x-28 lg:gap-x-36 md:items-center"
              >
                <div
                  aria-hidden="true"
                  className="timeline-icon absolute left-5 top-0 md:left-1/2 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 w-10 h-10 md:w-16 md:h-16 rounded-full bg-[#111518] border-2 border-white/10 ring-4 md:ring-8 ring-[#0A0C0E] flex items-center justify-center text-slate-500"
                >
                  <span className="material-symbols-outlined text-xl md:text-3xl">
                    {service.icon}
                  </span>
                  <span className="timeline-icon-lit absolute -inset-0.5 rounded-full bg-[#15211F] border-2 border-primary flex items-center justify-center text-[#76A897]">
                    <span className="material-symbols-outlined text-xl md:text-3xl">
                      {service.icon}
                    </span>
                  </span>
                </div>

                <div className={`timeline-reveal ${imageFirst ? "md:order-2" : "md:text-right"}`}>
                  {service.badge && (
                    <p className="inline-flex items-center gap-1.5 mb-4 px-3 py-1 rounded-full bg-primary/15 border border-primary/40 text-[#8BB8A8] text-xs font-semibold">
                      <span aria-hidden="true" className="material-symbols-outlined text-sm">
                        sell
                      </span>
                      {service.badge}
                    </p>
                  )}
                  <h3 className="font-display text-2xl font-bold text-white mb-3">
                    {index + 1}. {service.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed mb-6">{service.description}</p>
                  <ul className={`flex flex-wrap gap-2 ${imageFirst ? "" : "md:justify-end"}`}>
                    {service.tags.map((tag) => (
                      <li
                        key={tag}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-300 border border-white/10"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  aria-hidden="true"
                  className="timeline-reveal rounded-2xl border border-white/10 bg-[#111518] p-4 sm:p-6"
                >
                  <div className="h-44 lg:h-52 rounded-xl border border-white/10 bg-[#0A0C0E] overflow-hidden">
                    {service.visual}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default Services;
