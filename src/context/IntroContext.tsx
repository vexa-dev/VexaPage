import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface IntroContextType {
  isIntroActive: boolean;
  isIntroComplete: boolean;
  markIntroComplete: () => void;
}

const IntroContext = createContext<IntroContextType>({
  isIntroActive: false,
  isIntroComplete: true,
  markIntroComplete: () => {},
});

const INTRO_KEY = "vexa-intro-vista";

/** La intro se ve una vez por sesión, solo al entrar por la portada y sin movimiento reducido. */
function shouldPlayIntro(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.pathname !== "/" || window.location.hash) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(INTRO_KEY) === null;
  } catch {
    return true;
  }
}

export function IntroProvider({ children }: { children: ReactNode }) {
  const [isIntroComplete, setIsIntroComplete] = useState<boolean>(() => !shouldPlayIntro());

  const isIntroActive = !isIntroComplete;

  const markIntroComplete = useCallback(() => {
    setIsIntroComplete(true);
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Sin almacenamiento, la intro simplemente se repite en la próxima carga
    }
  }, []);

  return (
    <IntroContext.Provider value={{ isIntroActive, isIntroComplete, markIntroComplete }}>
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
