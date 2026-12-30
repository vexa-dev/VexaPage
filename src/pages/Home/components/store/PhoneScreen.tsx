import { ProductArt } from "./ProductArt";
import { DEBTS, soles, WEEK } from "./storeData";
import type { StoreState } from "./useStoreTour";

const TABS = ["home", "inventory_2", "receipt_long", "group"];

/** La app de la bodega: muestra al momento lo que se hace en la laptop */
export function PhoneScreen({ state }: { state: StoreState }) {
  const { isOrdered, isPaid, notice } = state;
  const rosa = DEBTS[0];
  const owed = DEBTS.reduce((sum, { total }) => sum + total, 0) - (isPaid ? rosa.total : 0);
  const today = WEEK[WEEK.length - 1].total + (isPaid ? rosa.total : 0);

  return (
    <div className="absolute inset-[4cqw] flex flex-col overflow-hidden [content-visibility:auto] rounded-[11cqw] bg-[#F3F5F1] text-[4.7cqw] leading-tight text-[#16201C]">
      {/* Cabecera con las ventas del día */}
      <div className="relative bg-[#123A2D] px-[1.4em] pb-[1.4em] pt-[1em] text-white">
        <div className="flex items-center justify-between text-[.92em] font-semibold">
          <span>18:40</span>
          <span className="absolute left-1/2 h-[1em] w-[1em] -translate-x-1/2 rounded-full bg-black" />
          <span className="h-[.85em] w-[1.7em] rounded-[.25em] border-[.1em] border-white/80 p-[.1em]">
            <span className="block h-full w-3/4 rounded-[.1em] bg-white" />
          </span>
        </div>
        <div className="mt-[1.5em] flex items-center justify-between">
          <span className="text-white/75">Vendido hoy</span>
          <span className="grid h-[2em] w-[2em] place-items-center rounded-full bg-[#8FC0AF] font-bold text-[#12261F]">
            B
          </span>
        </div>
        <b className="block text-[2.2em] leading-none tracking-tight tabular-nums">
          {soles(today)}
        </b>
        <svg viewBox="0 0 200 56" className="mt-[.9em] w-full overflow-visible">
          <path
            d="M0 50C14 46 20 40 34 41S58 30 72 32s22-14 38-12 22 9 36 4 30-18 54-20V56H0z"
            fill="#8FC0AF"
            opacity=".16"
          />
          <path
            d="M0 50C14 46 20 40 34 41S58 30 72 32s22-14 38-12 22 9 36 4 30-18 54-20"
            fill="none"
            stroke="#A9D6C5"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="200" cy="4" r="5" fill="#fff" />
        </svg>
        <div className="mt-[.5em] flex justify-between text-[.8em] text-white/60">
          <span>8:00</span>
          <span>13:00</span>
          <span>18:00</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-[.8em] px-[1em] pt-[1em]">
        <div className="rounded-[1.2em] bg-white p-[1em]">
          <div className="flex items-center gap-[.8em]">
            <ProductArt name="Leche" className="h-[3.1em] w-[3.1em]" />
            <span className="flex-1">
              <b className="font-semibold">Leche en lata</b>
              <span
                className={`block text-[.92em] font-medium ${isOrdered ? "text-[#1F5B45]" : "text-[#B3261E]"}`}
              >
                {isOrdered ? "24 en camino" : "Quedan 3"}
              </span>
            </span>
          </div>
          <span
            className={`mt-[.9em] block rounded-full py-[.7em] text-center font-semibold transition-colors duration-300 ${
              isOrdered ? "bg-[#DCEBE3] text-[#1F5B45]" : "bg-[#1F5B45] text-white"
            }`}
          >
            {isOrdered ? "Pedido enviado" : "Pedir más"}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-[1.2em] bg-white p-[1em]">
          <span>
            <span className="text-[.92em] text-[#5B6862]">Por cobrar</span>
            <b className="block text-[1.35em] tabular-nums">{soles(owed)}</b>
          </span>
          <span className="flex -space-x-[.6em]">
            {DEBTS.map(({ initials }, index) => (
              <span
                key={initials}
                className={`grid h-[2.3em] w-[2.3em] place-items-center rounded-full border-[.16em] border-white text-[.85em] font-semibold transition-[opacity,transform] duration-300 ${
                  index === 0 && isPaid ? "scale-50 opacity-0" : ""
                } ${["bg-[#F3D9B8]", "bg-[#CFE0D7]", "bg-[#D5E0EC]"][index]}`}
              >
                {initials}
              </span>
            ))}
          </span>
        </div>

        <div className="flex flex-1 items-center gap-[.8em] rounded-[1.2em] bg-white px-[1em]">
          <ProductArt name="Aceite" className="h-[2.7em] w-[2.7em]" />
          <span className="flex-1">
            <span className="text-[.92em] text-[#5B6862]">Lo más vendido</span>
            <b className="block font-semibold">Aceite 1 L</b>
          </span>
          <b className="tabular-nums">9</b>
        </div>
      </div>

      <div className="mt-[.8em] flex justify-around bg-white px-[.6em] pb-[1.3em] pt-[.7em]">
        {TABS.map((icon, index) => (
          <span
            key={icon}
            className={`material-symbols-outlined rounded-full px-[.55em] py-[.2em] text-[1.6em] leading-none ${
              index === 0 ? "bg-[#DCEBE3] text-[#1F5B45]" : "text-[#7B8781]"
            }`}
          >
            {icon}
          </span>
        ))}
      </div>

      {/* Aviso de lo que acaba de pasar en la laptop */}
      <div
        className={`absolute inset-x-[.8em] bottom-[5em] flex items-center gap-[.7em] rounded-[1.2em] bg-[#12261F] p-[1em] text-white shadow-[0_.6em_1.6em_rgb(0_0_0/.3)] transition-[opacity,transform] duration-500 ease-out ${
          notice ? "" : "translate-y-[60%] opacity-0"
        }`}
      >
        <span className="material-symbols-outlined text-[1.9em] leading-none text-[#8FC0AF]">
          check_circle
        </span>
        <span>
          <b className="font-semibold">{isPaid ? `${rosa.name} pagó` : "Pedido enviado"}</b>
          <span className="block text-[.92em] text-white/70">
            {isPaid ? soles(rosa.total) : "24 latas de leche"}
          </span>
        </span>
      </div>
    </div>
  );
}
