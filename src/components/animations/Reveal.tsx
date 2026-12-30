import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Fracción visible que lo activa */
  amount?: number;
  /** Retraso en ms */
  delay?: number;
}

/** Aparece una sola vez al entrar en pantalla. */
export function Reveal({ children, className = "", amount = 0.1, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [amount]);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-[opacity,transform] duration-500 ease-out ${
        visible ? "opacity-100" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}
