export function scrollASeccion(id: string): void {
  if (typeof document === "undefined") {
    return;
  }

  const elemento = document.getElementById(id);

  if (!elemento) {
    return;
  }

  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  elemento.scrollIntoView?.({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
}
