import React from "react";
import { cn } from "@/lib/utils";

export type AnimatedButtonProps<T extends React.ElementType = "button"> =
  React.ComponentPropsWithoutRef<T> & {
    children?: React.ReactNode;
    as?: T;
    className?: string;
  };

/** Botón secundario polimórfico: puede ser <button>, <a> o un <Link> de React Router. */
export function AnimatedButton<T extends React.ElementType = "button">({
  children,
  className = "",
  as,
  ...rest
}: AnimatedButtonProps<T>) {
  const Component: React.ElementType = as || "button";

  return (
    <Component
      {...(Component === "button" ? { type: "button" } : {})}
      {...rest}
      className={cn(
        "group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg",
        "bg-[#09090b] border border-[#27272a] hover:border-[#3f3f46]",
        "text-white font-medium text-sm sm:text-base tracking-normal",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      {children}
    </Component>
  );
}

export default AnimatedButton;
