import type { ReactNode } from "react";

/** Envases dibujados para el sistema de ejemplo de Quiénes somos */
const ART: Record<string, { tile: string; drawing: ReactNode }> = {
  Arroz: {
    tile: "#F3E9D7",
    drawing: (
      <>
        <path d="M11 9h18l1.5 4v17a4 4 0 0 1-4 4h-13a4 4 0 0 1-4-4V13z" fill="#FBF7EE" />
        <path d="M11 9h18l1.5 4h-21z" fill="#D9CBB0" />
        <path d="M14 6h12l3 3H11z" fill="#C24A35" />
        <rect x="9.5" y="17" width="21" height="10" fill="#C24A35" />
        <path d="M20 18.5c2.6 1.8 2.6 5.2 0 7-2.6-1.8-2.6-5.2 0-7z" fill="#FBF7EE" />
      </>
    ),
  },
  Aceite: {
    tile: "#FBF0CF",
    drawing: (
      <>
        <rect x="16.5" y="4" width="7" height="5" rx="1" fill="#2F7A4F" />
        <path
          d="M17 9h6v3.5c3.5 1.5 5 3.5 5 7V32a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V19.5c0-3.5 1.5-5.5 5-7z"
          fill="#F0B72F"
        />
        <path d="M14.5 19c.4-2 1.2-3 2.5-3.8V33h-2.5z" fill="#FBD978" />
        <rect x="12" y="21" width="16" height="9" fill="#2F7A4F" />
        <circle cx="20" cy="25.5" r="2.6" fill="#FBD978" />
      </>
    ),
  },
  Azúcar: {
    tile: "#E3ECF5",
    drawing: (
      <>
        <path d="M10.5 8h19l1 3-1 21a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3l-1-21z" fill="#FDFEFF" />
        <path d="M10.5 8h19l1 3h-21z" fill="#C5D5E6" />
        <path d="M9.9 18l20.3-4-.5 11-19.4 4z" fill="#2E68A8" />
        <rect x="16" y="18.5" width="4" height="4" rx=".6" fill="#FDFEFF" />
        <rect x="20.8" y="20.5" width="3.6" height="3.6" rx=".6" fill="#C5D5E6" />
      </>
    ),
  },
  Leche: {
    tile: "#E2EFEC",
    drawing: (
      <>
        <path d="M11 9v22c0 2 4 3.5 9 3.5s9-1.5 9-3.5V9z" fill="#F7FAFB" />
        <path
          d="M11 15c0 2 4 3.3 9 3.3s9-1.3 9-3.3v11c0 2-4 3.3-9 3.3S11 28 11 26z"
          fill="#C33B3B"
        />
        <path d="M15 21.5c1.5-2 3-2 5 0s3.5 2 5 0v3c-1.5 2-3 2-5 0s-3.5-2-5 0z" fill="#F7FAFB" />
        <ellipse cx="20" cy="9" rx="9" ry="3.3" fill="#CBD6D9" />
        <ellipse cx="20" cy="9" rx="6.8" ry="2.2" fill="#E9EFF0" />
      </>
    ),
  },
  Fideos: {
    tile: "#FBE6D3",
    drawing: (
      <>
        <path
          d="M10 7l2 1.5L14 7l2 1.5L18 7l2 1.5L22 7l2 1.5L26 7l2 1.5L30 7v27l-2-1.5L26 34l-2-1.5L22 34l-2-1.5L18 34l-2-1.5L14 34l-2-1.5L10 34z"
          fill="#E2762B"
        />
        <rect x="13" y="19" width="14" height="10" rx="2" fill="#FBE3A6" />
        <path
          d="M14 21.5c2-1.5 4 1.5 6 0s4-1.5 6 0M14 24.2c2-1.5 4 1.5 6 0s4-1.5 6 0M14 26.9c2-1.5 4 1.5 6 0s4-1.5 6 0"
          stroke="#D99A2B"
          strokeWidth="1"
          fill="none"
        />
        <rect x="13" y="11.5" width="14" height="4.5" rx="1" fill="#FFF4E2" />
      </>
    ),
  },
};

export function ProductArt({ name, className = "" }: { name: string; className?: string }) {
  const { tile, drawing } = ART[name];
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[.55em] ${className}`}
      style={{ background: tile }}
    >
      <svg viewBox="0 0 40 40" className="h-[84%] w-[84%]">
        {drawing}
      </svg>
    </span>
  );
}
