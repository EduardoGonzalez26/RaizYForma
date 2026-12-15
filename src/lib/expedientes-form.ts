import { formatCurrency } from "@/lib/format";
import { limpiarMoneda } from "@/lib/moneda";

export const FECHA_ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export type CotizacionPoliza = {
  monto: number;
  rangoMin: number | null;
  rangoMax: number | null;
  vigenteDesde: string | null;
  vigenteHasta: string | null;
};

export type CotizarPolizaResult =
  | { ok: true; cotizacion: CotizacionPoliza | null }
  | { ok: false; error: string };

export type CotizarPolizaInput = {
  tipo_inmueble: "habitacional" | "comercial";
  tipo_poliza: "basica" | "plus";
  monto_renta: number;
  fecha?: string;
};

export type IssueZodLike = {
  path: readonly PropertyKey[];
  message: string;
};

export type ActorDuplicadoEntrada = {
  key: string;
  etiqueta: string;
  correo: string;
  celular: string;
};

export type DuplicadosActores = Record<
  string,
  { correo: string[]; celular: string[] }
>;

export function esFechaISOValida(valor: string): boolean {
  if (!FECHA_ISO_RE.test(valor)) {
    return false;
  }

  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

export function sumarMeses(fechaISO: string, meses: number | string): string {
  if (!esFechaISOValida(fechaISO)) {
    return "";
  }

  const cantidad =
    typeof meses === "string" ? Number(meses.trim()) : meses;

  if (!Number.isFinite(cantidad) || !Number.isInteger(cantidad)) {
    return "";
  }

  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const totalMeses = mes - 1 + cantidad;
  const anioDestino = anio + Math.floor(totalMeses / 12);
  const mesDestino = ((totalMeses % 12) + 12) % 12;
  const ultimoDia = new Date(
    Date.UTC(anioDestino, mesDestino + 1, 0),
  ).getUTCDate();
  const diaDestino = Math.min(dia, ultimoDia);
  const pad = (numero: number, longitud = 2) =>
    String(numero).padStart(longitud, "0");

  return `${pad(anioDestino, 4)}-${pad(mesDestino + 1)}-${pad(diaDestino)}`;
}

export function normalizarCorreo(valor: string): string {
  return valor.trim().toLowerCase();
}

export function normalizarCelular(valor: string): string {
  return valor.replace(/\D/g, "");
}

export function detectarDuplicadosActores(
  actores: ActorDuplicadoEntrada[],
): DuplicadosActores {
  const resultado: DuplicadosActores = {};
  const correos = actores.map((actor) => normalizarCorreo(actor.correo));
  const celulares = actores.map((actor) => normalizarCelular(actor.celular));

  actores.forEach((actor, indice) => {
    const duplicados = { correo: [] as string[], celular: [] as string[] };

    actores.forEach((otro, otroIndice) => {
      if (indice === otroIndice) {
        return;
      }

      if (correos[indice] && correos[indice] === correos[otroIndice]) {
        duplicados.correo.push(otro.etiqueta);
      }

      if (
        celulares[indice] &&
        celulares[indice] === celulares[otroIndice]
      ) {
        duplicados.celular.push(otro.etiqueta);
      }
    });

    resultado[actor.key] = duplicados;
  });

  return resultado;
}

function unirEtiquetas(etiquetas: string[]): string {
  if (etiquetas.length <= 1) {
    return etiquetas[0] ?? "";
  }

  if (etiquetas.length === 2) {
    return `${etiquetas[0]} y ${etiquetas[1]}`;
  }

  return `${etiquetas.slice(0, -1).join(", ")} y ${
    etiquetas[etiquetas.length - 1]
  }`;
}

export function formatearMensajeDuplicado(
  campo: "correo" | "celular",
  etiquetas: string[],
): string | null {
  if (etiquetas.length === 0) {
    return null;
  }

  const sujeto = campo === "correo" ? "Este correo" : "Este celular";

  return `${sujeto} ya se capturó en ${unirEtiquetas(
    etiquetas,
  )}. Verifica que no estén cruzados los enlaces.`;
}

export function mapearPathAFieldName(path: readonly PropertyKey[]): string {
  return path.map((segmento) => String(segmento)).join("_");
}

export function mapearErroresZod(
  issues: readonly IssueZodLike[],
): Record<string, string> {
  const errores: Record<string, string> = {};

  for (const issue of issues) {
    const campo = mapearPathAFieldName(issue.path);

    if (campo && !(campo in errores)) {
      errores[campo] = issue.message;
    }
  }

  return errores;
}

export function formatearRangoRenta(
  rangoMin: number | null | undefined,
  rangoMax: number | null | undefined,
): string | null {
  if (rangoMin === null || rangoMin === undefined) {
    return null;
  }

  if (rangoMax === null || rangoMax === undefined) {
    return `Más de ${formatCurrency(rangoMin)}`;
  }

  if (rangoMin === 0) {
    return `De ${formatCurrency(0)} a ${formatCurrency(rangoMax)}`;
  }

  return `Más de ${formatCurrency(rangoMin)} y hasta ${formatCurrency(rangoMax)}`;
}

export function parsearMontoRentaOpcional(valor: string): number | null {
  const limpio = limpiarMoneda(valor);

  if (limpio === "") {
    return null;
  }

  const numero = Number(limpio);

  if (!Number.isFinite(numero) || numero <= 0) {
    return null;
  }

  return numero;
}

export type SupabaseErrorLike = {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
};

export function esErrorFuncionInexistente(
  error: SupabaseErrorLike | null | undefined,
): boolean {
  if (!error) {
    return false;
  }

  if ((error.code ?? "").toUpperCase() === "PGRST202") {
    return true;
  }

  const texto = `${error.message ?? ""} ${error.details ?? ""} ${
    error.hint ?? ""
  }`.toLowerCase();

  return (
    texto.includes("could not find the function") ||
    texto.includes("no function matches") ||
    (texto.includes("function") &&
      (texto.includes("does not exist") || texto.includes("not found")))
  );
}
