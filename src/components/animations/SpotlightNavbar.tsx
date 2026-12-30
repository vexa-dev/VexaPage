"use client";

import React, { useEffect, useRef, useState } from "react";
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
  renderItem?: (item: SpotlightNavItem, isActive: boolean, index: number) => React.ReactNode;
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

  const [lineX, setLineX] = useState<number | null>(null);

  const isLineVisible = lineX !== null && activeIndex >= 0 && activeIndex < items.length;

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const updatePosition = () => {
      const activeEl = nav.querySelector<HTMLElement>(`[data-nav-index="${activeIndex}"]`);
      // En móvil el menú está oculto y no tiene dimensiones
      if (!activeEl?.offsetWidth) return;
      setLineX(activeEl.offsetLeft + activeEl.offsetWidth / 2);
    };

    updatePosition();

    // El ancho de los enlaces cambia al cargar la fuente o redimensionar
    const resizeObserver = new ResizeObserver(updatePosition);
    resizeObserver.observe(nav);
    return () => resizeObserver.disconnect();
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
          className="pointer-events-none absolute bottom-0 left-1 -ml-4 h-0.5 w-8 rounded-full bg-[#76A897] transition-[opacity,transform] duration-300 ease-out"
          style={{ opacity: isLineVisible ? 1 : 0, transform: `translateX(${lineX ?? 0}px)` }}
        />
      </nav>
    </div>
  );
}

export default SpotlightNavbar;
