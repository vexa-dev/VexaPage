import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";
import { SITE } from "@/data/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useScrollTriggerRefresh } from "@/hooks/useScrollTriggerRefresh";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Portfolio } from "./sections/Portfolio";
import { Services } from "./sections/Services";
import { Team } from "./sections/Team";

// Es un adorno: si no se puede descargar, la página sigue sin él
const StarBackdrop = lazy<ComponentType>(() =>
  import("@/components/animations/StarBackdrop").catch(() => ({ default: () => null })),
);

export function HomePage() {
  useDocumentTitle(SITE.titles.home);
  useScrollTriggerRefresh();

  // El fondo de estrellas no se ve desde la portada: espera a que termine la entrada
  const [showStars, setShowStars] = useState(false);
  useEffect(() => {
    const show = () => setShowStars(true);
    const timer = setTimeout(show, 3500);
    window.addEventListener("scroll", show, { once: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", show);
    };
  }, []);

  return (
    <main>
      {showStars && (
        <Suspense fallback={null}>
          <StarBackdrop />
        </Suspense>
      )}
      <Hero />
      <About />
      <Services />
      <Portfolio />
      <Team />
      <Contact />
    </main>
  );
}
