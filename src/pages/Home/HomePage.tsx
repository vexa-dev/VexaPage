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

  // Con movimiento reducido no hay V animada: el cielo es una imagen quieta
  const [isStill, setIsStill] = useState(false);
  useEffect(() => setIsStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  return (
    <main>
      {isStill && (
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
