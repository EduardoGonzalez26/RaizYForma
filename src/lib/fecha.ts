const FECHA_RE = /^\d{4}-\d{2}-\d{2}$/;

export function fechaHoyCdmx(fecha: Date | string | number): string {
  const date = fecha instanceof Date ? fecha : new Date(fecha);
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const valor = (tipo: string) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";

  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

function parseFecha(valor: string): { y: number; m: number; d: number } | null {
  if (!FECHA_RE.test(valor)) {
    return null;
  }

  const [y, m, d] = valor.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));

  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }

  return { y, m, d };
}

export function calcularDuracion(desde: string, hasta: string): string {
  const inicio = parseFecha(desde);
  const fin = parseFecha(hasta);

  if (!inicio || !fin) {
    return "";
  }

  const start = Date.UTC(inicio.y, inicio.m - 1, inicio.d);
  const end = Date.UTC(fin.y, fin.m - 1, fin.d);

  if (end < start) {
    return "";
  }

  let meses = (fin.y - inicio.y) * 12 + (fin.m - inicio.m);

  if (fin.d < inicio.d) {
    meses -= 1;
  }

  if (meses < 1) {
    const dias = Math.round((end - start) / (24 * 60 * 60 * 1000));
    return dias === 0
      ? "Menos de 1 día"
      : `${dias} ${dias === 1 ? "día" : "días"}`;
  }

  const anios = Math.floor(meses / 12);
  const mesesResto = meses % 12;
  const partes: string[] = [];

  if (anios > 0) {
    partes.push(`${anios} ${anios === 1 ? "año" : "años"}`);
  }

  if (mesesResto > 0) {
    partes.push(
      `${mesesResto} ${mesesResto === 1 ? "mes" : "meses"}`,
    );
  }

  return partes.join(" ");
}
