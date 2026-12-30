import type { Ref } from "react";
import { ProductArt } from "./ProductArt";
import { DEBTS, PRODUCTS, SALES, soles, WEEK } from "./storeData";
import type { StoreState } from "./useStoreTour";

const NAV = [
  { tour: "inventario", icon: "inventory_2", label: "Inventario" },
  { tour: "ventas", icon: "receipt_long", label: "Ventas" },
  { tour: "clientes", icon: "group", label: "Clientes" },
];

const VIEW =
  "absolute inset-0 flex flex-col px-[1.9em] pt-[1.6em] pb-[1.3em] transition-[opacity,transform] duration-300 ease-out";
const HIDDEN = "opacity-0 translate-y-[.8em]";
const TITLE = "font-display font-bold text-[1.9em] tracking-tight";
const CARD = "rounded-[.9em] bg-white shadow-[0_0_0_1px_rgb(22_32_28/.07)]";
const PILL = "rounded-full px-[1em] py-[.5em] font-semibold transition-colors duration-200";

interface LaptopScreenProps {
  state: StoreState;
  screenRef: Ref<HTMLDivElement>;
  cursorRef: Ref<HTMLDivElement>;
}

/** Sistema de la bodega en la laptop. Todo se mide en `em`, así escala con la pantalla */
export function LaptopScreen({ state, screenRef, cursorRef }: LaptopScreenProps) {
  const { view, day, isOrdered, isPaid } = state;
  const value = PRODUCTS.reduce((sum, { price, stock }) => sum + price * stock, 0);
  const owed = DEBTS.reduce((sum, { total }) => sum + total, 0) - (isPaid ? DEBTS[0].total : 0);
  const best = Math.max(...WEEK.map(({ total }) => total));

  return (
    <div
      ref={screenRef}
      className="absolute inset-0 flex overflow-hidden [content-visibility:auto] bg-[#F3F5F1] text-[2.7cqw] @md:text-[2cqw] leading-tight text-[#16201C]"
    >
      <div className="flex w-[4.6em] shrink-0 flex-col bg-[#12261F] px-[.8em] py-[1.4em] text-white @md:w-[12.5em]">
        <div className="mb-[1.8em] flex items-center gap-[.7em] px-[.3em]">
          <span className="grid h-[2.3em] w-[2.3em] shrink-0 place-items-center rounded-[.6em] bg-[#8FC0AF] font-bold text-[#12261F]">
            B
          </span>
          <span className="hidden font-semibold @md:block">Bodega San Martín</span>
        </div>
        {NAV.map(({ tour, icon, label }, index) => (
          <span
            key={tour}
            data-tour={tour}
            className={`mb-[.3em] flex items-center gap-[.7em] rounded-[.7em] px-[.7em] py-[.75em] font-medium transition-colors duration-200 ${
              view === index ? "bg-white/15 text-white" : "text-white/60"
            }`}
          >
            <span className="material-symbols-outlined text-[1.5em] leading-none">{icon}</span>
            <span className="hidden @md:block">{label}</span>
          </span>
        ))}
      </div>

      <div className="relative flex-1">
        {/* Inventario */}
        <div className={`${VIEW} ${view === 0 ? "" : HIDDEN}`}>
          <div className="flex items-center justify-between">
            <span className={TITLE}>Inventario</span>
            <span className="hidden w-[15em] items-center gap-[.5em] rounded-full bg-white px-[1em] py-[.55em] text-[#5B6862] shadow-[0_0_0_1px_rgb(22_32_28/.07)] @md:flex">
              <span className="material-symbols-outlined text-[1.3em] leading-none">search</span>
              Buscar producto
            </span>
          </div>
          <div className="mt-[.6em] flex gap-[1.6em] text-[#5B6862]">
            <span>
              Valor en tienda <b className="text-[#16201C]">{soles(value)}</b>
            </span>
            <span>
              Por reponer{" "}
              <b className={isOrdered ? "text-[#1F5B45]" : "text-[#B3261E]"}>{isOrdered ? 0 : 1}</b>
            </span>
          </div>
          <div
            className={`${CARD} mt-[1em] flex flex-1 flex-col divide-y divide-[#16201C]/[.07] px-[1.2em]`}
          >
            {PRODUCTS.map(({ name, unit, price, stock, isLow }) => (
              <div key={name} className="about-row flex flex-1 items-center gap-[1em]">
                <ProductArt
                  name={name}
                  className="h-[2.3em] w-[2.3em] @md:h-[2.9em] @md:w-[2.9em]"
                />
                <span className="flex-1">
                  <b className="font-semibold">{name}</b>
                  <span className="block text-[.88em] text-[#5B6862]">{unit}</span>
                </span>
                <span className="hidden w-[6em] text-[#5B6862] @md:block">{soles(price)}</span>
                {isLow ? (
                  <span
                    data-tour="pedir"
                    className={`${PILL} w-[8.8em] text-center ${isOrdered ? "bg-[#DCEBE3] text-[#1F5B45]" : "bg-[#1F5B45] text-white"}`}
                  >
                    {isOrdered ? "24 en camino" : "Pedir"}
                  </span>
                ) : (
                  <span className="hidden h-[.5em] w-[8.8em] overflow-hidden rounded-full bg-[#E6EBE6] @md:block">
                    <span
                      className="block h-full rounded-full bg-[#5FA088]"
                      style={{ width: `${(stock / 20) * 100}%` }}
                    />
                  </span>
                )}
                <b
                  className={`w-[1.8em] text-right text-[1.25em] tabular-nums ${isLow && !isOrdered ? "text-[#B3261E]" : ""}`}
                >
                  {stock}
                </b>
              </div>
            ))}
          </div>
        </div>

        {/* Ventas */}
        <div className={`${VIEW} ${view === 1 ? "" : HIDDEN}`}>
          <span className={TITLE}>Ventas</span>
          <div className="mt-[1em] flex min-h-0 flex-1 gap-[1em]">
            <div className={`${CARD} flex flex-[1.5] flex-col p-[1.3em]`}>
              <span className="text-[#5B6862]">{day === 6 ? "Hoy, lunes" : "Sábado"}</span>
              <b className="mt-[.15em] text-[2.3em] tracking-tight tabular-nums">
                {soles(WEEK[day].total)}
              </b>
              <div className="mt-[1em] flex min-h-0 flex-1 items-end gap-[.8em]">
                {WEEK.map(({ day: label, total }, index) => (
                  <span
                    key={label}
                    data-tour={index === 4 ? "sabado" : index === 6 ? "hoy" : undefined}
                    className="flex h-full flex-1 flex-col justify-end text-center text-[.88em] text-[#5B6862]"
                  >
                    <span
                      className={`block origin-bottom rounded-[.45em] ${
                        index === day ? "bg-[#1F5B45]" : "bg-[#CFE0D7]"
                      }`}
                      style={{
                        height: `${(total / best) * 82}%`,
                        transform: view === 1 ? "none" : "scaleY(.15)",
                        transition: `background-color .2s, transform .5s ease-out ${view === 1 ? index * 35 : 0}ms`,
                      }}
                    />
                    <span className="mt-[.5em]">{label}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className={`${CARD} hidden flex-1 flex-col px-[1.2em] py-[1.1em] @md:flex`}>
              <b className="font-semibold">Últimas ventas</b>
              {SALES.map(({ time, items, total }) => (
                <span
                  key={time}
                  className="flex flex-1 items-center gap-[.7em] border-b border-[#16201C]/[.07] last:border-0"
                >
                  <ProductArt name={items[0]} className="h-[2.3em] w-[2.3em]" />
                  <span className="flex-1">
                    {items
                      .join(" y ")
                      .toLowerCase()
                      .replace(/^./, (c) => c.toUpperCase())}
                    <span className="block text-[.85em] text-[#5B6862]">{time}</span>
                  </span>
                  <b className="tabular-nums">{total.toFixed(2)}</b>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Clientes */}
        <div className={`${VIEW} ${view === 2 ? "" : HIDDEN}`}>
          <span className={TITLE}>Clientes</span>
          <div className="mt-[.6em] text-[#5B6862]">
            Por cobrar <b className="tabular-nums text-[#16201C]">{soles(owed)}</b>
          </div>
          <div
            className={`${CARD} mt-[1em] flex flex-1 flex-col divide-y divide-[#16201C]/[.07] px-[1.2em]`}
          >
            {DEBTS.map(({ name, initials, since, items, total }, index) => {
              const isDone = index === 0 && isPaid;
              return (
                <div key={name} className="flex flex-1 items-center gap-[1em]">
                  <span className="grid h-[3em] w-[3em] shrink-0 place-items-center rounded-full bg-[#DCEBE3] font-semibold text-[#1F5B45]">
                    {initials}
                  </span>
                  <span className="flex-1">
                    <b className="font-semibold">{name}</b>
                    <span className="block whitespace-nowrap text-[.88em] text-[#5B6862]">
                      {isDone ? "Pagó hoy" : `Del ${since}`}
                    </span>
                  </span>
                  <span className="hidden gap-[.35em] @md:flex">
                    {items.map((item) => (
                      <ProductArt key={item} name={item} className="h-[2.4em] w-[2.4em]" />
                    ))}
                  </span>
                  <b
                    className={`w-[4.6em] text-right text-[1.15em] tabular-nums ${isDone ? "text-[#5B6862] line-through" : ""}`}
                  >
                    {soles(total)}
                  </b>
                  <span
                    data-tour={index === 0 ? "cobrar" : undefined}
                    className={`${PILL} w-[6.6em] text-center ${
                      isDone
                        ? "bg-[#DCEBE3] text-[#1F5B45]"
                        : index === 0
                          ? "bg-[#1F5B45] text-white"
                          : "text-[#1F5B45] shadow-[inset_0_0_0_1px_rgb(31_91_69/.35)]"
                    }`}
                  >
                    {isDone ? "Pagado" : "Cobrar"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div ref={cursorRef} className="store-cursor absolute left-0 top-0 h-0 w-0 opacity-0">
        <span className="store-click absolute -left-[2em] -top-[2em] h-[4em] w-[4em] rounded-full bg-[#1F5B45] opacity-0" />
        <svg
          viewBox="0 0 20 24"
          className="store-arrow absolute left-0 top-0 h-[3em] w-[2.5em] origin-top-left overflow-visible @md:h-[2.5em] @md:w-[2.1em]"
        >
          <path
            d="M1.5 1.2v17.6l4.7-4.2 3 6.9 3.3-1.4-3-6.8h6.3z"
            fill="#0B0D0E"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
