"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { cn } from "@/lib/utils";

export interface SpotlightNavItem {
  id: string;
  label: string;
  href?: string;
}

export interface SpotlightNavbarProps {
  items: SpotlightNavItem[];
  activeId?: string | null;
  className?: string;
  onItemClick?: (item: SpotlightNavItem, index: number) => void;
  renderItem?: (
    item: SpotlightNavItem,
    isActive: boolean,
    index: number,
  ) => React.ReactNode;
}

/**
 * SpotlightNavbar
 * Navbar transparente con una línea que se desliza bajo la sección activa.
 */
export function SpotlightNavbar({
  items,
  activeId,
  className,
  onItemClick,
  renderItem,
}: SpotlightNavbarProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const [internalActiveIndex, setInternalActiveIndex] = useState(0);

  const activeIndex = React.useMemo(() => {
    if (activeId === undefined) return internalActiveIndex;
    if (!activeId) return -1;
    const found = items.findIndex((i) => i.id === activeId);
    return found;
  }, [activeId, items, internalActiveIndex]);

  const lineX = useRef(0);
  const controlsRef = useRef<{ stop: () => void } | null>(null);

  const isLineVisible = activeIndex >= 0 && activeIndex < items.length;

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const updatePosition = (animateSpring: boolean) => {
      if (activeIndex < 0 || activeIndex >= items.length) return;

      const activeEl = nav.querySelector<HTMLElement>(`[data-nav-index="${activeIndex}"]`);
      if (!activeEl) return;

      const navRect = nav.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();

      // Si el elemento no tiene dimensiones visibles aún (ej. durante la animación de intro)
      if (itemRect.width === 0) return;

      const targetX = itemRect.left - navRect.left + itemRect.width / 2;

      controlsRef.current?.stop();

      if (!animateSpring || lineX.current === 0) {
        lineX.current = targetX;
        nav.style.setProperty("--line-x", `${targetX}px`);
      } else {
        controlsRef.current = animate(lineX.current, targetX, {
          type: "spring",
          stiffness: 220,
          damping: 24,
          onUpdate: (v) => {
            lineX.current = v;
            nav.style.setProperty("--line-x", `${v}px`);
          },
        });
      }
    };

    updatePosition(true);

    // ResizeObserver para recalcular cuando el navbar pasa de oculto a visible tras la Intro
    const resizeObserver = new ResizeObserver(() => {
      updatePosition(false);
    });
    resizeObserver.observe(nav);

    const handleResize = () => updatePosition(false);
    window.addEventListener("resize", handleResize);

    return () => {
      controlsRef.current?.stop();
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [activeIndex, items.length]);

  const handleItemClick = (item: SpotlightNavItem, index: number) => {
    setInternalActiveIndex(index);
    onItemClick?.(item, index);
  };

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <nav
        ref={navRef}
        className="relative h-10 px-1 flex items-center bg-transparent border-0 shadow-none overflow-visible"
      >
        {/* Lista de enlaces */}
        <ul className="relative flex items-center h-full gap-1 z-10">
          {items.map((item, idx) => {
            const isActive = activeIndex === idx;

            return (
              <li
                key={item.id}
                data-nav-index={idx}
                className="relative h-full flex items-center justify-center"
              >
                {renderItem ? (
                  renderItem(item, isActive, idx)
                ) : (
                  <a
                    href={item.href || `#${item.id}`}
                    onClick={(e) => {
                      if (!item.href) e.preventDefault();
                      handleItemClick(item, idx);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-200 rounded-full select-none",
                      "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
                      isActive
                        ? "text-slate-900 dark:text-white font-semibold"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white",
                    )}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Línea que se desliza bajo la sección activa */}
        <div
          className="pointer-events-none absolute bottom-0 -translate-x-1/2 h-0.5 w-8 rounded-full bg-[#76A897] transition-opacity duration-300"
          style={{ opacity: isLineVisible ? 1 : 0, left: "var(--line-x, 50%)" }}
        />
      </nav>
    </div>
  );
}

export default SpotlightNavbar;
