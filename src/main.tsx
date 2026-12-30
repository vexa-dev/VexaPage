import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./styles/index.css";

// Protección básica de contenido (igual que el sitio original): sin menú contextual ni arrastre.
const block = (e: Event) => e.preventDefault();
document.addEventListener("contextmenu", block);
document.addEventListener("dragstart", block);
document.addEventListener("drop", block);

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// La portada llega ya renderizada en el HTML (scripts/prerender.mjs); el resto de rutas, vacío.
if (root.hasChildNodes() && window.location.pathname === "/") {
  hydrateRoot(root, app);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
