export type EntradaDecisionLoader = {
  href: string | null | undefined;
  target?: string | null;
  download?: boolean;
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  defaultPrevented?: boolean;
  urlActual: { pathname: string; search: string };
  origen: string;
};

/**
 * Decide si un clic debe activar la barra superior de navegación.
 * Solo acepta clics primarios simples en enlaces internos que cambian
 * ruta o query string (no hash-only, misma ruta, nueva pestaña ni descargas).
 */
export function debeMostrarLoaderNavegacion(
  entrada: EntradaDecisionLoader,
): boolean {
  if (entrada.defaultPrevented) {
    return false;
  }

  if ((entrada.button ?? 0) !== 0) {
    return false;
  }

  if (
    entrada.metaKey ||
    entrada.ctrlKey ||
    entrada.shiftKey ||
    entrada.altKey
  ) {
    return false;
  }

  if (entrada.download) {
    return false;
  }

  const target = (entrada.target ?? "").trim().toLowerCase();
  if (target !== "" && target !== "_self") {
    return false;
  }

  const href = (entrada.href ?? "").trim();
  if (!href) {
    return false;
  }

  const hrefMinusculas = href.toLowerCase();
  if (
    hrefMinusculas.startsWith("#") ||
    hrefMinusculas.startsWith("mailto:") ||
    hrefMinusculas.startsWith("tel:") ||
    hrefMinusculas.startsWith("javascript:")
  ) {
    return false;
  }

  let origen: URL;
  let destino: URL;
  try {
    origen = new URL(entrada.origen);
    destino = new URL(href, origen);
  } catch {
    return false;
  }

  if (destino.protocol !== "http:" && destino.protocol !== "https:") {
    return false;
  }

  if (destino.origin !== origen.origin) {
    return false;
  }

  return (
    destino.pathname !== entrada.urlActual.pathname ||
    destino.search !== entrada.urlActual.search
  );
}

export function claveUbicacionNavegacion(
  pathname: string,
  search: string,
): string {
  const query = search.startsWith("?") ? search.slice(1) : search;
  return `${pathname}?${query}`;
}
