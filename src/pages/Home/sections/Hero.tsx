import { useIntro } from "@/context/IntroContext";
import MetallicPaint from "@/components/animations/MetallicPaint";

export function Hero() {
  const { isIntroActive } = useIntro();

  return (
    <section
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden"
      id="inicio"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center w-full">
        <div
          id="hero-metallic-logo"
          style={isIntroActive ? { opacity: 0, visibility: "hidden" } : undefined}
          className="flex justify-center mb-10"
        >
          <div className="relative h-48 w-48 md:h-72 md:w-72 flex items-center justify-center">
            {/* Logo de VEXA con efecto de metal líquido reflectivo y flujo continuo suave */}
            <MetallicPaint
              imageSrc="/img/vexa-symbol.svg"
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
              className="relative z-10 w-full h-full"
            />
          </div>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-extrabold mb-6 leading-tight max-w-4xl mx-auto text-slate-900 dark:text-white transition-colors duration-300">
          <div
            id="hero-headline-1"
            style={isIntroActive ? { opacity: 0, visibility: "hidden" } : undefined}
            className="inline-block"
          >
            VEXA: <span className="text-[#76A897]">Innovación</span>
          </div>
          <br />
          <div
            id="hero-headline-2"
            style={isIntroActive ? { opacity: 0, visibility: "hidden" } : undefined}
            className="inline-block"
          >
            en Software a tu Medida
          </div>
        </h1>
        <p
          id="hero-description"
          style={isIntroActive ? { opacity: 0, visibility: "hidden" } : undefined}
          className="text-slate-600 dark:text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed transition-colors duration-300"
        >
          Especialistas en el desarrollo de experiencias web premium, aplicaciones móviles de alto
          rendimiento y sistemas robustos de gestión de inventarios para impulsar tu crecimiento.
        </p>
        <div
          id="hero-actions"
          style={isIntroActive ? { opacity: 0, visibility: "hidden" } : undefined}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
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
