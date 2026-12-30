/**
 * Datos de la bodega de ejemplo. Son los mismos en la libreta (que es una imagen), en la laptop
 * y en el celular: si cambias uno, revisa que los totales sigan cuadrando.
 */
export const PRODUCTS = [
  { name: "Arroz", unit: "5 kg", price: 21.5, stock: 12 },
  { name: "Aceite", unit: "1 L", price: 9.8, stock: 8 },
  { name: "Azúcar", unit: "1 kg", price: 4.2, stock: 20 },
  { name: "Leche", unit: "en lata", price: 4.5, stock: 3, isLow: true },
  { name: "Fideos", unit: "500 g", price: 3.2, stock: 15 },
];

/** Ventas de los últimos siete días, en soles. El último es hoy */
export const WEEK = [
  { day: "Mar", total: 286 },
  { day: "Mié", total: 318.4 },
  { day: "Jue", total: 264.9 },
  { day: "Vie", total: 401.2 },
  { day: "Sáb", total: 468.7 },
  { day: "Dom", total: 377.5 },
  { day: "Lun", total: 342.5 },
];

export const SALES = [
  { time: "18:32", items: ["Arroz", "Aceite"], total: 31.3 },
  { time: "18:15", items: ["Leche", "Fideos"], total: 7.7 },
  { time: "17:58", items: ["Azúcar"], total: 4.2 },
  { time: "17:40", items: ["Aceite", "Fideos"], total: 13 },
];

export const DEBTS = [
  { name: "Sra. Rosa", initials: "SR", since: "sábado", items: ["Aceite", "Leche", "Azúcar"] },
  { name: "Don Julio", initials: "DJ", since: "domingo", items: ["Fideos", "Azúcar"] },
  { name: "Carmen", initials: "C", since: "domingo", items: ["Leche", "Fideos"] },
].map((debt) => ({
  ...debt,
  total: debt.items.reduce(
    (sum, item) => sum + PRODUCTS.find(({ name }) => name === item)!.price,
    0,
  ),
}));

export const soles = (value: number) => `S/ ${value.toFixed(2)}`;
