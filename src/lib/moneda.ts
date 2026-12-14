export function normalizarMoneda(valor: string): string {
  const limpio = valor.replace(/[^\d.]/g, "");
  const [entero = "", ...resto] = limpio.split(".");
  const decimales = resto.join("").slice(0, 2);
  const enteroSinCeros = entero.replace(/^0+(?=\d)/, "");

  if (resto.length > 0) {
    return `${enteroSinCeros || "0"}.${decimales}`;
  }

  return enteroSinCeros;
}

export function formatearMoneda(raw: string): string {
  if (!raw) {
    return "";
  }

  const tienePunto = raw.includes(".");
  const [entero, decimales = ""] = raw.split(".");
  const enteroConComas = (entero || "0").replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );

  return `$${enteroConComas}${tienePunto ? `.${decimales}` : ""}`;
}

export function limpiarMoneda(valor: string): string {
  const normalizado = normalizarMoneda(valor);
  return normalizado.endsWith(".")
    ? normalizado.slice(0, -1)
    : normalizado;
}
