import type { EstatusContractual } from "@/lib/format";
import { ESTATUS_CONTRACTUALES } from "@/lib/format";
import type { Database } from "@/lib/supabase/database.types";

export type EstatusInterno = Database["public"]["Enums"]["estatus_expediente"];

export const FILTROS_ESTATUS: Record<EstatusContractual, EstatusInterno[]> = {
  incompleta: [
    "recibiendo_informacion",
    "en_revision",
    "completo_por_aprobar",
    "listo_para_investigacion",
  ],
  en_investigacion: ["en_investigacion"],
  aprobada: ["aprobado"],
  rechazada: ["observado"],
};

export const TAMANO_PAGINA = 10;
export const LONGITUD_MAX_BUSQUEDA = 120;

export const ORDENES_LISTA = ["creado", "folio", "renta"] as const;
export type OrdenLista = (typeof ORDENES_LISTA)[number];
export type DireccionLista = "asc" | "desc";

export type ParametrosLista = {
  q: string;
  estatus: EstatusContractual | null;
  orden: OrdenLista;
  dir: DireccionLista;
  pagina: number;
};

export type EntradaParametrosLista = {
  q?: string | string[];
  estatus?: string | string[];
  orden?: string | string[];
  dir?: string | string[];
  pagina?: string | string[];
};

export type ConteosKpi = Record<EstatusContractual, number> & {
  total: number;
};

export type ActorLista = {
  rol: string;
  nombre: string | null;
  datos: unknown;
};

export type ExpedienteListaFila = {
  id: string;
  folio: string;
  tipo_inmueble: string;
  tipo_poliza: string;
  estatus: string;
  monto_renta: number | null;
  monto_poliza: number | null;
  created_at: string;
  asesor: { nombre: string } | null;
  actores: ActorLista[] | ActorLista | null;
};

export type ExpedienteVista = ExpedienteListaFila & {
  clienteNombre: string;
  clienteSecundario: string;
};

const ESTATUS_CONTRACTUALES_VALIDOS = new Set<string>(
  ESTATUS_CONTRACTUALES.map((opcion) => opcion.value),
);

export function esEstatusContractual(
  valor: string,
): valor is EstatusContractual {
  return ESTATUS_CONTRACTUALES_VALIDOS.has(valor);
}

function esOrdenLista(valor: string): valor is OrdenLista {
  return (ORDENES_LISTA as readonly string[]).includes(valor);
}

function primerValor(valor: string | string[] | undefined): string {
  if (Array.isArray(valor)) {
    return valor[0] ?? "";
  }
  return valor ?? "";
}

export function direccionPorDefecto(orden: OrdenLista): DireccionLista {
  return orden === "folio" ? "asc" : "desc";
}

export function normalizarParametrosLista(
  entrada: EntradaParametrosLista,
): ParametrosLista {
  const q = primerValor(entrada.q)
    .trim()
    .slice(0, LONGITUD_MAX_BUSQUEDA);

  const estatusRaw = primerValor(entrada.estatus);
  const estatus = esEstatusContractual(estatusRaw) ? estatusRaw : null;

  const ordenRaw = primerValor(entrada.orden);
  const orden: OrdenLista = esOrdenLista(ordenRaw) ? ordenRaw : "creado";

  const dirRaw = primerValor(entrada.dir);
  const dir: DireccionLista =
    dirRaw === "asc" || dirRaw === "desc"
      ? dirRaw
      : direccionPorDefecto(orden);

  const paginaRaw = primerValor(entrada.pagina);
  const paginaNumero = /^\d+$/.test(paginaRaw)
    ? Number.parseInt(paginaRaw, 10)
    : 1;
  const pagina =
    Number.isFinite(paginaNumero) && paginaNumero >= 1
      ? Math.min(paginaNumero, 1_000_000)
      : 1;

  return { q, estatus, orden, dir, pagina };
}

export function construirUrlLista(parametros: ParametrosLista): string {
  const busqueda = new URLSearchParams();
  const q = parametros.q.trim();

  if (q) {
    busqueda.set("q", q);
  }
  if (parametros.estatus) {
    busqueda.set("estatus", parametros.estatus);
  }
  if (parametros.orden !== "creado") {
    busqueda.set("orden", parametros.orden);
  }
  if (parametros.dir !== direccionPorDefecto(parametros.orden)) {
    busqueda.set("dir", parametros.dir);
  }
  if (parametros.pagina > 1) {
    busqueda.set("pagina", String(parametros.pagina));
  }

  const query = busqueda.toString();
  return query ? `/panel/expedientes?${query}` : "/panel/expedientes";
}

export function siguienteOrden(
  ordenActual: OrdenLista,
  dirActual: DireccionLista,
  columna: OrdenLista,
): { orden: OrdenLista; dir: DireccionLista } {
  if (ordenActual === columna) {
    return {
      orden: columna,
      dir: dirActual === "asc" ? "desc" : "asc",
    };
  }

  return { orden: columna, dir: direccionPorDefecto(columna) };
}

export function escaparPatronIlike(texto: string): string {
  return texto.replace(/[\\%_]/g, (caracter) => `\\${caracter}`);
}

export function construirPatronIlike(texto: string): string {
  return `%${escaparPatronIlike(texto)}%`;
}

function formatearValorFiltroOr(valor: string): string {
  // PostgREST usa comas y paréntesis como separadores dentro de .or().
  if (/[(),"'\s]/.test(valor)) {
    const escapado = valor.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return `"${escapado}"`;
  }
  return valor;
}

export function construirCondicionIlike(
  columna: string,
  texto: string,
): string {
  const patron = construirPatronIlike(texto);
  return `${columna}.ilike.${formatearValorFiltroOr(patron)}`;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function filtrarUuids(
  valores: Iterable<string | null | undefined>,
): string[] {
  const unicos = new Set<string>();

  for (const valor of valores) {
    if (typeof valor === "string" && UUID_RE.test(valor)) {
      unicos.add(valor);
    }
  }

  return [...unicos];
}

export function construirCondicionesBusqueda(
  q: string,
  idsExpedientes: Iterable<string | null | undefined>,
  idsAsesores: Iterable<string | null | undefined>,
): string[] {
  const condiciones = [construirCondicionIlike("folio", q)];

  const expedienteIds = filtrarUuids(idsExpedientes);
  if (expedienteIds.length > 0) {
    condiciones.push(`id.in.(${expedienteIds.join(",")})`);
  }

  const asesorIds = filtrarUuids(idsAsesores);
  if (asesorIds.length > 0) {
    condiciones.push(`asesor_id.in.(${asesorIds.join(",")})`);
  }

  return condiciones;
}

function textoLimpio(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function extraerDireccionInmueble(datos: unknown): string {
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return "";
  }

  return textoLimpio((datos as Record<string, unknown>).inmueble_direccion);
}

function normalizarActores(
  actores: ExpedienteListaFila["actores"],
): ActorLista[] {
  if (Array.isArray(actores)) {
    return actores;
  }
  if (actores && typeof actores === "object") {
    return [actores];
  }
  return [];
}

export function derivarFilaLista(
  fila: ExpedienteListaFila,
): ExpedienteVista {
  const actores = normalizarActores(fila.actores);
  const inquilino = actores.find((actor) => actor.rol === "inquilino");
  const arrendador = actores.find((actor) => actor.rol === "arrendador");

  const nombreInquilino = textoLimpio(inquilino?.nombre);
  const nombreArrendador = textoLimpio(arrendador?.nombre);
  const direccion = extraerDireccionInmueble(arrendador?.datos);

  const clienteNombre =
    nombreInquilino || nombreArrendador || textoLimpio(fila.folio) || "Sin nombre";

  const clienteSecundario =
    direccion ||
    (nombreArrendador
      ? `Propietario: ${nombreArrendador}`
      : "Sin dirección registrada");

  return {
    ...fila,
    clienteNombre,
    clienteSecundario,
  };
}

export function textoResultados({
  pagina,
  tamano,
  total,
}: {
  pagina: number;
  tamano: number;
  total: number;
}): string {
  if (total <= 0) {
    return "Mostrando 0 de 0 expedientes";
  }

  const inicio = (pagina - 1) * tamano + 1;
  const fin = Math.min(pagina * tamano, total);
  const sufijo = total === 1 ? "expediente" : "expedientes";

  if (inicio >= fin) {
    return `Mostrando ${fin} de ${total} ${sufijo}`;
  }

  return `Mostrando ${inicio}–${fin} de ${total} ${sufijo}`;
}

export type ElementoPagina = number | "elipsis";

export function paginasVisibles(
  pagina: number,
  totalPaginas: number,
): ElementoPagina[] {
  if (totalPaginas <= 0) {
    return [];
  }

  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, indice) => indice + 1);
  }

  const paginas = new Set<number>([
    1,
    totalPaginas,
    pagina - 1,
    pagina,
    pagina + 1,
  ]);

  if (pagina <= 3) {
    paginas.add(2);
    paginas.add(3);
    paginas.add(4);
  }
  if (pagina >= totalPaginas - 2) {
    paginas.add(totalPaginas - 3);
    paginas.add(totalPaginas - 2);
    paginas.add(totalPaginas - 1);
  }

  const ordenadas = [...paginas]
    .filter((numero) => numero >= 1 && numero <= totalPaginas)
    .sort((a, b) => a - b);

  const resultado: ElementoPagina[] = [];
  let anterior = 0;

  for (const numero of ordenadas) {
    if (anterior > 0 && numero - anterior > 1) {
      resultado.push("elipsis");
    }
    resultado.push(numero);
    anterior = numero;
  }

  return resultado;
}

export const COLUMNA_ORDEN: Record<
  OrdenLista,
  "created_at" | "folio" | "monto_renta"
> = {
  creado: "created_at",
  folio: "folio",
  renta: "monto_renta",
};
