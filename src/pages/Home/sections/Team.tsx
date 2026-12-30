import { useState, useRef, useEffect } from "react";
import type { Swiper } from "swiper";
import { Reveal } from "@/components/animations/Reveal";

// Estilos de Swiper y EffectCreative
import "swiper/css";
import "swiper/css/effect-creative";

import { TEAM_MEMBERS } from "@/data/team";
import { useNearViewport } from "@/hooks/useNearViewport";
import { TeamCard } from "../components/TeamCard";

export function Team() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const swiperInstanceRef = useRef<Swiper | null>(null);

  const near = useNearViewport(containerRef);

  // El carrusel se descarga al acercarse a la sección
  useEffect(() => {
    if (!near) return;
    let cancelled = false;

    import("@/lib/swiper").then(({ Swiper, EffectCreative }) => {
      if (cancelled || !containerRef.current) return;
      swiperInstanceRef.current = new Swiper(containerRef.current, {
        modules: [EffectCreative],
        effect: "creative",
        grabCursor: true,
        slidesPerView: 1,
        centeredSlides: true,
        loop: true,
        speed: 650,
        creativeEffect: {
          prev: {
            shadow: true,
            translate: [0, 0, -400],
            opacity: 0.6,
          },
          next: {
            translate: ["100%", 0, 0],
          },
        },
        on: {
          slideChange: (s) => {
            setActiveIndex(s.realIndex);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      swiperInstanceRef.current?.destroy(true, true);
      swiperInstanceRef.current = null;
    };
  }, [near]);

  const goToSlide = (index: number) => {
    swiperInstanceRef.current?.slideToLoop(index);
  };

  const nextSlide = () => {
    swiperInstanceRef.current?.slideNext();
  };

  const prevSlide = () => {
    swiperInstanceRef.current?.slidePrev();
  };

  return (
    <section
      className="py-24 relative isolate overflow-hidden bg-[#0A0C0E] transition-colors duration-500"
      id="equipo"
    >
      <div className="max-w-7xl mx-auto px-6 relative z-20">
        {/* Cabecera de la Sección */}
        <div className="text-center lg:text-left mb-12 sm:mb-14 max-w-sm sm:max-w-md lg:max-w-5xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-slate-900 dark:text-white transition-colors duration-300">
            Nuestro Equipo
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed">
            Las mentes brillantes y apasionadas detrás de nuestra excelencia técnica.
          </p>
        </div>

        {/* Carrusel Swiper 3D Creative Effect (Animación de aparición al llegar su turno en scroll) */}
        <Reveal
          amount={0.2}
          className="relative w-full max-w-sm sm:max-w-md lg:max-w-5xl mx-auto select-none"
        >
          <div ref={containerRef} className="swiper w-full rounded-[28px]">
            <div className="swiper-wrapper">
              {TEAM_MEMBERS.map((member, i) => (
                <div key={member.name} className="swiper-slide w-full">
                  <TeamCard member={member} isActive={i === activeIndex} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Controles de Navegación: Puntos de Paginación y Botones de Flecha */}
        <div className="flex items-center justify-center gap-6 lg:justify-between max-w-sm sm:max-w-md lg:max-w-5xl mx-auto mt-8 pt-4 px-2">
          {/* Puntos de Paginación */}
          <div className="order-2 lg:order-none flex items-center gap-2">
            {TEAM_MEMBERS.map((member, i) => (
              <button
                key={member.name}
                onClick={() => goToSlide(i)}
                aria-label={`Ir al perfil de ${member.name}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  i === activeIndex
                    ? "w-8 bg-[#548D7B]"
                    : "w-2 bg-slate-400/40 dark:bg-white/25 hover:bg-slate-400 dark:hover:bg-white/50"
                }`}
              />
            ))}
          </div>

          {/* Flechas: en móvil rodean los puntos para no quedar bajo el botón de WhatsApp */}
          <div className="contents lg:flex items-center gap-3">
            <button
              onClick={prevSlide}
              aria-label="Miembro anterior"
              className="order-1 lg:order-none w-11 h-11 rounded-full bg-[#111518]/80 hover:bg-[#161B20] border border-white/10 hover:border-white/20 flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">chevron_left</span>
            </button>
            <button
              onClick={nextSlide}
              aria-label="Siguiente miembro"
              className="order-3 lg:order-none w-11 h-11 rounded-full bg-[#111518]/80 hover:bg-[#3B705F] hover:border-[#548D7B] hover:text-white border border-white/15 flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
            >
              <span className="material-symbols-outlined text-xl">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
