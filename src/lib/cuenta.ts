export function limpiarClabe(valor: string): string {
  return valor.replace(/\D/g, "").slice(0, 18);
}

export function formatearClabe(valor: string): string {
  const digitos = limpiarClabe(valor);
  return digitos.replace(/(\d{4})(?=\d)/g, "$1 ");
}
