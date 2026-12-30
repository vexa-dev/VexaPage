/**
 * Descarga la fuente de iconos (Material Symbols Outlined) solo con los iconos de la lista.
 * Uso: agrega el nombre a ICONS y ejecuta `npm run iconos`.
 */
import { writeFile } from "node:fs/promises";

const ICONS = `
account_tree admin_panel_settings alternate_email arrow_back arrow_forward auto_awesome
category chat check check_circle chevron_left chevron_right close code content_copy
database devices directions_boat directions_car edit_note email engineering error
expand_more finance_mode gavel group groups home icecream info inventory inventory_2
keyboard_arrow_down layers lightbulb link lock menu menu_book monitor_heart monitoring
package_2 person preview print query_stats receipt_long restaurant rocket_launch search
security sell send shopping_bag shopping_cart smartphone sms speed stay_primary_portrait
support_agent sync sync_alt task_alt trending_up tune verified warning web widgets
`;

const names = [...new Set(ICONS.split(/\s+/).filter(Boolean))].sort();
const url = `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=${names.join(",")}`;

// Google entrega WOFF2 solo a navegadores modernos
const headers = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36",
};
const css = await fetch(url, { headers });
if (!css.ok)
  throw new Error(`Google Fonts respondió ${css.status}: revisa los nombres de los iconos`);

const fontUrl = (await css.text()).match(/url\((https:[^)]+)\)\s*format\(['"]woff2['"]\)/)?.[1];
if (!fontUrl) throw new Error("No se encontró la fuente WOFF2 en la respuesta");

const font = Buffer.from(await (await fetch(fontUrl)).arrayBuffer());
await writeFile(new URL("../public/fonts/iconos.woff2", import.meta.url), font);
console.log(`${names.length} iconos, ${(font.length / 1024).toFixed(1)} KB`);
