import { useState, useEffect, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { HOME_SECTION_IDS, NAV_ITEMS } from "@/data/navigation";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { SectionLink } from "./SectionLink";
import { SpotlightNavbar } from "@/components/animations/SpotlightNavbar";
import { cn } from "@/lib/utils";

const NO_SECTIONS: readonly string[] = [];

export function Header() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHome = pathname === "/";
  const isProjects = pathname === "/proyectos";
  const scrolled = useHeaderScroll(30);
  const activeSection = useScrollSpy(isHome ? HOME_SECTION_IDS : NO_SECTIONS, {
    offset: 160,
    topThreshold: 120,
  });

  // Cerrar el menú móvil al navegar
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Cerrar con Escape cuando el menú móvil está abierto
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  // Totalmente transparente solo en la presentación (Hero de Home sin scroll); luego difuminado (glass)
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ease-in-out ${
        isTransparent
          ? "bg-transparent border-b border-transparent shadow-none"
          : "glass border-b border-white/5 header-scrolled"
      }`}
    >
      <nav className="w-full max-w-[1400px] mx-auto px-8 sm:px-10 lg:px-14 xl:px-16 h-16 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* ========================================================= */}
        {/* 1. LOGO VEXA A LA IZQUIERDA (Más hacia el extremo izquierdo) */}
        {/* ========================================================= */}
        <div className="intro-brand flex items-center gap-3 justify-self-start">
          <div className="relative w-10 h-10 flex-shrink-0 flex items-center justify-center">
            <img
              src="/img/vexa-fondo-negro.svg"
              alt=""
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </div>
          <span className="font-display font-extrabold text-2xl tracking-tight text-white transition-colors">
            {["V", "E", "X", "A"].map((letter, i) => (
              <span key={letter} className="intro-letter" style={{ "--i": i } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </div>

        {/* ========================================================= */}
        {/* 2. ENLACES DEL NAVBAR CENTRADOS EXACTAMENTE EN EL MEDIO */}
        {/* ========================================================= */}
        <div className="intro-late hidden md:flex items-center justify-center justify-self-center">
          <SpotlightNavbar
            items={NAV_ITEMS}
            activeId={isHome ? activeSection : isProjects ? "portafolio" : ""}
            renderItem={(item, isActive) => {
              const linkClasses = cn(
                "px-4 py-1.5 text-xs sm:text-sm transition-colors duration-200 rounded-full select-none inline-flex items-center justify-center",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#548D7B]",
                isActive
                  ? "text-white font-semibold"
                  : "text-slate-400 hover:text-white font-medium",
              );

              return item.id === "portafolio" && isProjects ? (
                <Link className={linkClasses} to="/proyectos">
                  {item.label}
                </Link>
              ) : (
                <SectionLink className={linkClasses} to={item.id}>
                  {item.label}
                </SectionLink>
              );
            }}
          />
        </div>

        {/* ========================================================= */}
        {/* 3. BOTÓN CONTACTO A LA DERECHA (Proporcional al logo) */}
        {/* ========================================================= */}
        <div className="intro-late hidden md:flex items-center justify-end justify-self-end">
          <SectionLink
            to="contacto"
            className={cn(
              "px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide text-white border",
              isHome && activeSection === "contacto"
                ? "bg-[#3B705F] border-[#3B705F]"
                : "bg-[#111518] border-white/15 hover:border-white/30",
            )}
          >
            Contacto
          </SectionLink>
        </div>

        {/* ========================================================= */}
        {/* MÓVIL: Botón hamburguesa sin bordes con animación a X     */}
        {/* ========================================================= */}
        <div className="intro-late flex md:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            aria-expanded={mobileMenuOpen}
            className="relative w-10 h-10 -mr-2 flex items-center justify-center bg-transparent border-0 outline-none focus-visible:ring-1 focus-visible:ring-[#548D7B] rounded-lg cursor-pointer active:scale-90 transition-transform duration-200"
          >
            <span className="relative w-6 h-[18px] flex flex-col justify-between items-end">
              <span
                className={cn(
                  "block h-[2px] w-6 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center",
                  mobileMenuOpen
                    ? "translate-y-[8px] rotate-45 bg-[#8FC0AF]"
                    : "bg-white",
                )}
              />
              <span
                className={cn(
                  "block h-[2px] w-4 rounded-full bg-[#8FC0AF] transition-all duration-200 ease-out origin-right",
                  mobileMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100",
                )}
              />
              <span
                className={cn(
                  "block h-[2px] w-6 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center",
                  mobileMenuOpen
                    ? "-translate-y-[8px] -rotate-45 bg-[#8FC0AF]"
                    : "bg-white",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* MÓVIL: Menú desplegable pegado al navbar, alineado a la derecha */}
      {/* ========================================================= */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 top-16 -z-10 bg-black/25 backdrop-blur-[1px]"
        />
      )}

      <div
        inert={!mobileMenuOpen}
        className={cn(
          "md:hidden absolute right-0 top-full grid w-56 rounded-bl-2xl transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] bg-[#0A0C0E]/95 backdrop-blur-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.75)]",
          mobileMenuOpen ? "grid-rows-[1fr] opacity-100 visible" : "grid-rows-[0fr] opacity-0 invisible",
        )}
      >
        <div className="overflow-hidden min-h-0">
          <div className="px-8 sm:px-10 pt-2 pb-6 flex flex-col items-end">
            <div className="flex flex-col items-end gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = isHome
                  ? activeSection === item.id
                  : isProjects && item.id === "portafolio";

                const linkClasses = cn(
                  "py-2 text-[15px] tracking-tight flex items-center justify-end gap-2.5 transition-colors duration-200",
                  isActive
                    ? "text-white font-semibold"
                    : "text-slate-400 hover:text-white font-normal",
                );

                const content = (
                  <>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8FC0AF] shadow-[0_0_8px_#8FC0AF]" />
                    )}
                    <span>{item.label}</span>
                  </>
                );

                return item.id === "portafolio" && isProjects ? (
                  <Link
                    key={item.id}
                    to="/proyectos"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkClasses}
                  >
                    {content}
                  </Link>
                ) : (
                  <SectionLink
                    key={item.id}
                    to={item.id}
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkClasses}
                  >
                    {content}
                  </SectionLink>
                );
              })}
            </div>

            <div className="w-full h-px bg-white/10 my-3.5" />

            <SectionLink
              to="contacto"
              onClick={() => setMobileMenuOpen(false)}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#3B705F] to-[#548D7B] hover:from-[#498974] hover:to-[#639F8B] text-white text-sm font-semibold tracking-wide ring-1 ring-inset ring-white/15 shadow-[0_8px_24px_-6px_rgba(84,141,123,0.6)] transition-all duration-200 active:scale-[0.97]"
            >
              <span>Contacto</span>
              <span className="material-symbols-outlined text-base transition-transform duration-200 group-hover:translate-x-0.5">
                arrow_forward
              </span>
            </SectionLink>
          </div>
        </div>
      </div>
    </header>
  );
}
