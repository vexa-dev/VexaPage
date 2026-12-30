/**
 * Escribe la portada ya renderizada dentro de dist/index.html, para que se vea antes de que
 * cargue el JavaScript. 404.html queda vacío a propósito: sirve al resto de rutas.
 */
import { readFile, rm, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const { render } = await import(new URL("dist-ssr/entry-server.js", root).href);

// React antepone los <link rel="preload"> al HTML: su sitio es el <head>
const [, links, html] = render("/").match(/^((?:<link[^>]*>)*)([\s\S]*)$/);
if (!html.includes('id="inicio"')) throw new Error("El prerender no contiene la portada");

const file = new URL("dist/index.html", root);
const page = await readFile(file, "utf8");
const marker = '<div id="root"></div>';
if (!page.includes(marker)) throw new Error(`No se encontró ${marker} en dist/index.html`);

await writeFile(
  file,
  page
    .replace("</head>", () => `${links}</head>`)
    .replace(marker, () => `<div id="root">${html}</div>`),
);
await rm(new URL("dist-ssr", root), { recursive: true });
console.log(`Portada prerenderizada (${(html.length / 1024).toFixed(0)} KB)`);
