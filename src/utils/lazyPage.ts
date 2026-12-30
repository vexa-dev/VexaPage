import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "vexa-recarga";

/**
 * React.lazy para páginas. Si el archivo ya no existe porque se publicó una versión nueva
 * con la pestaña abierta, recarga una vez para obtenerla.
 */
export function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return lazy(async () => {
    try {
      const page = await load();
      sessionStorage.removeItem(RELOAD_KEY);
      return page;
    } catch (error) {
      if (sessionStorage.getItem(RELOAD_KEY)) throw error;
      sessionStorage.setItem(RELOAD_KEY, "1");
      window.location.reload();
      return new Promise<never>(() => {});
    }
  });
}
