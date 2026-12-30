import { HeroLogo } from "../components/HeroLogo";

export function Hero() {
  return (
    <section
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden"
      id="inicio"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center w-full">
        <div className="hero-enter flex justify-center mb-10">
          <HeroLogo />
        </div>
        <h1 className="hero-enter [animation-delay:60ms] font-display text-3xl md:text-5xl font-extrabold mb-6 leading-tight max-w-4xl mx-auto text-white">
          VEXA: <span className="text-[#76A897]">Innovación</span>
          <br />
          en Software a tu Medida
        </h1>
        <p className="hero-enter [animation-delay:120ms] text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
          Especialistas en el desarrollo de experiencias web premium, aplicaciones móviles de alto
          rendimiento y sistemas robustos de gestión de inventarios para impulsar tu crecimiento.
        </p>
        <div
          id="hero-actions"
          className="hero-enter [animation-delay:180ms] flex flex-col sm:flex-row items-center justify-center gap-4"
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
