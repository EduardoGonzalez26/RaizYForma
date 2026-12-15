import { esFechaISOValida } from "@/lib/expedientes-form";
import {
  formatCurrency,
  formatDateOnly,
  tipoInmuebleLabels,
  tipoPolizaLabels,
} from "@/lib/format";

export const LONGITUD_MAX_BUSQUEDA_TABULADOR = 120;
export const MAX_MONTO_TARIFA = 9_999_999_999.99;

export type TipoInmueble = "habitacional" | "comercial";
export type FiltroInmueble = TipoInmueble | "todos";
export type TipoPoliza = "basica" | "plus";

export type TarifaTabulador = {
  id: string;
  tipo_inmueble: TipoInmueble;
  tipo_poliza: TipoPoliza;
  rango_renta_min: number;
  rango_renta_max: number | null;
  monto_poliza: number;
  vigente_desde: string;
  vigente_hasta: string | null;
};

export type TarifaTabuladorCruda = {
  id: string;
  tipo_inmueble: string;
  tipo_poliza: string;
  rango_renta_min: number | string;
  rango_renta_max: number | string | null;
  monto_poliza: number | string;
  vigente_desde: string;
  vigente_hasta: string | null;
};

export type ParametrosTabulador = {
  q: string;
  inmueble: FiltroInmueble;
};

export type EntradaParametrosTabulador = {
  q?: string | string[] | null;
  inmueble?: string | string[] | null;
};

export type ConsultaTabulador =
  | { tipo: "vacia"; texto: "" }
  | { tipo: "monto"; valor: number; texto: string }
  | { tipo: "texto"; texto: string; terminos: string[] };

export type VigenciaGeneral = {
  vigente_desde: string;
  vigente_hasta: string | null;
  clave: string;
  etiqueta: string;
};

export type FilaComparativa = {
  clave: string;
  rango_renta_min: number;
  rango_renta_max: number | null;
  basica: TarifaTabulador | null;
  plus: TarifaTabulador | null;
};

export type ComparativaInmueble = {
  tipoInmueble: TipoInmueble;
  titulo: string;
  modo: "comparativa" | "fallback";
  filas: FilaComparativa[];
  basica: TarifaTabulador[];
  plus: TarifaTabulador[];
  vigenciaGeneral: VigenciaGeneral | null;
};

export type SimulacionInmueble = {
  tipoInmueble: TipoInmueble;
  titulo: string;
  basica: TarifaTabulador | null;
  plus: TarifaTabulador | null;
};

export type ClaveGrupoTabulador = `${TipoInmueble}-${TipoPoliza}`;

export type GrupoTabulador = {
  clave: ClaveGrupoTabulador;
  tipoInmueble: TipoInmueble;
  tipoPoliza: TipoPoliza;
  titulo: string;
  tarifas: TarifaTabulador[];
};

export type CambiosTarifa = {
  rango_renta_min: number;
  rango_renta_max: number | null;
  monto_poliza: number;
  vigente_desde: string;
  vigente_hasta: string | null;
};

export type CampoCambiosTarifa = keyof CambiosTarifa;

export type CambiosTarifaEntrada = {
  [K in CampoCambiosTarifa]: unknown;
};

export type ResultadoCambiosTarifa =
  | { ok: true; cambios: CambiosTarifa }
  | { ok: false; error: string; campo?: CampoCambiosTarifa };

export type CambiosTarifaFormulario = {
  rango_renta_min: string;
  rango_renta_max: string;
  monto_poliza: string;
  vigente_desde: string;
  vigente_hasta: string;
};

export type TarifaCandidata = Pick<
  TarifaTabulador,
  | "tipo_inmueble"
  | "tipo_poliza"
  | "rango_renta_min"
  | "rango_renta_max"
  | "vigente_desde"
  | "vigente_hasta"
> & { id?: string };

const ORDEN_GRUPOS: ReadonlyArray<{
  tipoInmueble: TipoInmueble;
  tipoPoliza: TipoPoliza;
}> = [
  { tipoInmueble: "habitacional", tipoPoliza: "basica" },
  { tipoInmueble: "habitacional", tipoPoliza: "plus" },
  { tipoInmueble: "comercial", tipoPoliza: "basica" },
  { tipoInmueble: "comercial", tipoPoliza: "plus" },
];

function primerValor(valor: string | string[] | null | undefined): string {
  if (Array.isArray(valor)) {
    return valor[0] ?? "";
  }
  return valor ?? "";
}

function esNumeroValido(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor);
}

export function normalizarTarifa(
  fila: TarifaTabuladorCruda,
): TarifaTabulador | null {
  if (
    fila.tipo_inmueble !== "habitacional" &&
    fila.tipo_inmueble !== "comercial"
  ) {
    return null;
  }

  if (fila.tipo_poliza !== "basica" && fila.tipo_poliza !== "plus") {
    return null;
  }

  const rangoMin = Number(fila.rango_renta_min);
  const monto = Number(fila.monto_poliza);

  if (!Number.isFinite(rangoMin) || !Number.isFinite(monto)) {
    return null;
  }

  const rangoMax =
    fila.rango_renta_max === null ? null : Number(fila.rango_renta_max);

  if (rangoMax !== null && !Number.isFinite(rangoMax)) {
    return null;
  }

  return {
    id: fila.id,
    tipo_inmueble: fila.tipo_inmueble,
    tipo_poliza: fila.tipo_poliza,
    rango_renta_min: rangoMin,
    rango_renta_max: rangoMax,
    monto_poliza: monto,
    vigente_desde: fila.vigente_desde,
    vigente_hasta: fila.vigente_hasta,
  };
}

export function formatearRangoTarifa(
  rangoMin: number,
  rangoMax: number | null,
): string {
  if (rangoMax === null) {
    return `Más de ${formatCurrency(rangoMin)}`;
  }

  const inferior =
    rangoMin <= 0 ? 0 : Math.round((rangoMin + 0.01) * 100) / 100;

  return `${formatCurrency(inferior)}–${formatCurrency(rangoMax)}`;
}

export function formatearVigenciaTarifa(
  vigenteDesde: string,
  vigenteHasta: string | null,
): string {
  if (!vigenteHasta) {
    return `Desde ${formatDateOnly(vigenteDesde)}`;
  }

  return `${formatDateOnly(vigenteDesde)} – ${formatDateOnly(vigenteHasta)}`;
}

const REGEX_MONTO_CONSULTA =
  /^\$?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;
const REGEX_ANIO_SIN_FORMATO = /^\d{4}$/;
const ANIO_VIGENCIA_MIN = 1900;
const ANIO_VIGENCIA_MAX = 2100;

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function construirTerminosTexto(texto: string): string[] {
  return normalizarTexto(texto).split(/\s+/).filter(Boolean);
}

/**
 * Distingue una renta/monto (con formato monetario o numérico claro) de una
 * búsqueda de texto. Un año de 4 dígitos sin formato (1900–2100) se trata
 * como texto para filtrar por vigencia; con `$`, comas o decimales es monto.
 */
export function interpretarConsultaTabulador(
  q: string,
): ConsultaTabulador {
  const texto = q.trim().slice(0, LONGITUD_MAX_BUSQUEDA_TABULADOR);
  if (!texto) {
    return { tipo: "vacia", texto: "" };
  }

  if (REGEX_ANIO_SIN_FORMATO.test(texto)) {
    const anio = Number(texto);
    if (anio >= ANIO_VIGENCIA_MIN && anio <= ANIO_VIGENCIA_MAX) {
      return {
        tipo: "texto",
        texto,
        terminos: construirTerminosTexto(texto),
      };
    }
  }

  if (REGEX_MONTO_CONSULTA.test(texto)) {
    const valor = Number(texto.replace(/[$,\s]/g, ""));
    if (Number.isFinite(valor)) {
      return { tipo: "monto", valor, texto };
    }
  }

  return {
    tipo: "texto",
    texto,
    terminos: construirTerminosTexto(texto),
  };
}

export function montoEnRangoRenta(
  monto: number,
  rangoMin: number,
  rangoMax: number | null,
): boolean {
  return (
    monto > rangoMin && (rangoMax === null || monto <= rangoMax)
  );
}

export function tarifaCoincideConRenta(
  tarifa: Pick<TarifaTabulador, "rango_renta_min" | "rango_renta_max">,
  monto: number,
): boolean {
  return montoEnRangoRenta(
    monto,
    tarifa.rango_renta_min,
    tarifa.rango_renta_max,
  );
}

function tarifaCoincideTexto(
  tarifa: TarifaTabulador,
  terminos: string[],
): boolean {
  if (terminos.length === 0) {
    return true;
  }

  const inmuebleLabel =
    tipoInmuebleLabels[tarifa.tipo_inmueble] ?? tarifa.tipo_inmueble;
  const polizaLabel =
    tipoPolizaLabels[tarifa.tipo_poliza] ?? tarifa.tipo_poliza;

  const contenido = normalizarTexto(
    [
      tarifa.tipo_inmueble,
      tarifa.tipo_poliza,
      inmuebleLabel,
      polizaLabel,
      `póliza ${polizaLabel}`,
      formatearRangoTarifa(tarifa.rango_renta_min, tarifa.rango_renta_max),
      formatCurrency(tarifa.monto_poliza),
      String(tarifa.rango_renta_min),
      tarifa.rango_renta_max === null ? "" : String(tarifa.rango_renta_max),
      String(tarifa.monto_poliza),
      tarifa.vigente_desde,
      formatDateOnly(tarifa.vigente_desde),
      tarifa.vigente_hasta ?? "",
      formatearVigenciaTarifa(tarifa.vigente_desde, tarifa.vigente_hasta),
    ].join(" "),
  );

  return terminos.every((termino) => contenido.includes(termino));
}

export function normalizarParametrosTabulador(
  entrada: EntradaParametrosTabulador,
): ParametrosTabulador {
  const q = primerValor(entrada.q)
    .trim()
    .slice(0, LONGITUD_MAX_BUSQUEDA_TABULADOR);

  const inmuebleRaw = primerValor(entrada.inmueble);
  const inmueble: FiltroInmueble =
    inmuebleRaw === "comercial" || inmuebleRaw === "todos"
      ? inmuebleRaw
      : "habitacional";

  return { q, inmueble };
}

export function construirUrlTabulador(
  parametros: ParametrosTabulador,
): string {
  const busqueda = new URLSearchParams();
  const q = parametros.q.trim();

  if (q) {
    busqueda.set("q", q);
  }
  if (parametros.inmueble === "comercial" || parametros.inmueble === "todos") {
    busqueda.set("inmueble", parametros.inmueble);
  }

  const query = busqueda.toString();
  return query ? `/panel/tabulador?${query}` : "/panel/tabulador";
}

export function parametrosTabuladorIguales(
  a: ParametrosTabulador,
  b: ParametrosTabulador,
): boolean {
  return a.q === b.q && a.inmueble === b.inmueble;
}

export function filtrarTabulador(
  tarifas: TarifaTabulador[],
  parametros: ParametrosTabulador,
): TarifaTabulador[] {
  const consulta = interpretarConsultaTabulador(parametros.q);

  return tarifas.filter((tarifa) => {
    if (
      parametros.inmueble !== "todos" &&
      tarifa.tipo_inmueble !== parametros.inmueble
    ) {
      return false;
    }

    // Una renta numérica no filtra filas: la tabla permanece completa y el
    // simulador resalta las coincidencias en el cliente.
    if (consulta.tipo === "texto") {
      return tarifaCoincideTexto(tarifa, consulta.terminos);
    }

    return true;
  });
}

function claveVigencia(
  vigencia: Pick<TarifaTabulador, "vigente_desde" | "vigente_hasta">,
): string {
  return `${vigencia.vigente_desde}|${vigencia.vigente_hasta ?? ""}`;
}

export function obtenerVigenciaGeneral(
  tarifas: Array<Pick<TarifaTabulador, "vigente_desde" | "vigente_hasta">>,
): VigenciaGeneral | null {
  if (tarifas.length === 0) {
    return null;
  }

  const conteo = new Map<
    string,
    {
      vigencia: Pick<TarifaTabulador, "vigente_desde" | "vigente_hasta">;
      cantidad: number;
    }
  >();

  for (const tarifa of tarifas) {
    const clave = claveVigencia(tarifa);
    const actual = conteo.get(clave);
    if (actual) {
      actual.cantidad += 1;
    } else {
      conteo.set(clave, {
        vigencia: {
          vigente_desde: tarifa.vigente_desde,
          vigente_hasta: tarifa.vigente_hasta,
        },
        cantidad: 1,
      });
    }
  }

  const candidatas = Array.from(conteo.values()).sort((a, b) => {
    if (b.cantidad !== a.cantidad) {
      return b.cantidad - a.cantidad;
    }
    // Empate: vigencia más reciente; a igual fecha, la abierta primero.
    const porDesde = b.vigencia.vigente_desde.localeCompare(
      a.vigencia.vigente_desde,
    );
    if (porDesde !== 0) {
      return porDesde;
    }
    if (a.vigencia.vigente_hasta === null && b.vigencia.vigente_hasta !== null) {
      return -1;
    }
    if (a.vigencia.vigente_hasta !== null && b.vigencia.vigente_hasta === null) {
      return 1;
    }
    return (b.vigencia.vigente_hasta ?? "").localeCompare(
      a.vigencia.vigente_hasta ?? "",
    );
  });

  const elegida = candidatas[0].vigencia;

  return {
    vigente_desde: elegida.vigente_desde,
    vigente_hasta: elegida.vigente_hasta,
    clave: claveVigencia(elegida),
    etiqueta: formatearVigenciaTarifa(
      elegida.vigente_desde,
      elegida.vigente_hasta,
    ),
  };
}

export function esVigenciaGeneral(
  tarifa: Pick<TarifaTabulador, "vigente_desde" | "vigente_hasta">,
  vigencia: VigenciaGeneral | null,
): boolean {
  return !vigencia || claveVigencia(tarifa) === vigencia.clave;
}

function claveRango(
  tarifa: Pick<TarifaTabulador, "rango_renta_min" | "rango_renta_max">,
): string {
  return `${tarifa.rango_renta_min}|${tarifa.rango_renta_max ?? "inf"}`;
}

function ordenarTarifasPorRango(
  tarifas: TarifaTabulador[],
): TarifaTabulador[] {
  return [...tarifas].sort((a, b) => {
    if (a.rango_renta_min !== b.rango_renta_min) {
      return a.rango_renta_min - b.rango_renta_min;
    }
    const maxA = a.rango_renta_max ?? Number.POSITIVE_INFINITY;
    const maxB = b.rango_renta_max ?? Number.POSITIVE_INFINITY;
    if (maxA !== maxB) {
      return maxA - maxB;
    }
    return a.id.localeCompare(b.id);
  });
}

/**
 * Construye la comparativa por inmueble. Si Básica y Plus comparten
 * exactamente los mismos rangos (min/max), arma filas alineadas; si no,
 * devuelve modo `fallback` con las listas separadas por póliza.
 */
export function construirComparativaInmueble(
  tarifas: TarifaTabulador[],
): ComparativaInmueble[] {
  const inmuebles: TipoInmueble[] = ["habitacional", "comercial"];

  return inmuebles.flatMap((tipoInmueble): ComparativaInmueble[] => {
    const delInmueble = tarifas.filter(
      (tarifa) => tarifa.tipo_inmueble === tipoInmueble,
    );

    if (delInmueble.length === 0) {
      return [];
    }

    const basica = ordenarTarifasPorRango(
      delInmueble.filter((tarifa) => tarifa.tipo_poliza === "basica"),
    );
    const plus = ordenarTarifasPorRango(
      delInmueble.filter((tarifa) => tarifa.tipo_poliza === "plus"),
    );

    const mapaBasica = new Map<string, TarifaTabulador>();
    const mapaPlus = new Map<string, TarifaTabulador>();

    for (const tarifa of basica) {
      const clave = claveRango(tarifa);
      if (!mapaBasica.has(clave)) {
        mapaBasica.set(clave, tarifa);
      }
    }
    for (const tarifa of plus) {
      const clave = claveRango(tarifa);
      if (!mapaPlus.has(clave)) {
        mapaPlus.set(clave, tarifa);
      }
    }

    const clavesBasica = Array.from(mapaBasica.keys());
    const clavesPlus = Array.from(mapaPlus.keys());
    const mismosRangos =
      clavesBasica.length > 0 &&
      clavesBasica.length === clavesPlus.length &&
      clavesBasica.every((clave) => mapaPlus.has(clave));

    const vigenciaGeneral = obtenerVigenciaGeneral(delInmueble);
    const titulo = tipoInmuebleLabels[tipoInmueble] ?? tipoInmueble;

    if (!mismosRangos) {
      return [
        {
          tipoInmueble,
          titulo,
          modo: "fallback" as const,
          filas: [],
          basica,
          plus,
          vigenciaGeneral,
        },
      ];
    }

    const filas: FilaComparativa[] = clavesBasica
      .map((clave) => {
        const tarifaBasica = mapaBasica.get(clave) ?? null;
        const tarifaPlus = mapaPlus.get(clave) ?? null;
        const referencia = (tarifaBasica ?? tarifaPlus)!;
        return {
          clave: `${tipoInmueble}-${clave}`,
          rango_renta_min: referencia.rango_renta_min,
          rango_renta_max: referencia.rango_renta_max,
          basica: tarifaBasica,
          plus: tarifaPlus,
        };
      })
      .sort((a, b) => {
        if (a.rango_renta_min !== b.rango_renta_min) {
          return a.rango_renta_min - b.rango_renta_min;
        }
        const maxA = a.rango_renta_max ?? Number.POSITIVE_INFINITY;
        const maxB = b.rango_renta_max ?? Number.POSITIVE_INFINITY;
        return maxA - maxB;
      });

    return [
      {
        tipoInmueble,
        titulo,
        modo: "comparativa" as const,
        filas,
        basica,
        plus,
        vigenciaGeneral,
      },
    ];
  });
}

export function obtenerSimulacionRenta(
  tarifas: TarifaTabulador[],
  monto: number,
): SimulacionInmueble[] {
  const inmuebles: TipoInmueble[] = ["habitacional", "comercial"];

  return inmuebles.flatMap((tipoInmueble): SimulacionInmueble[] => {
    const delInmueble = tarifas.filter(
      (tarifa) => tarifa.tipo_inmueble === tipoInmueble,
    );

    if (delInmueble.length === 0) {
      return [];
    }

    const basica =
      delInmueble.find(
        (tarifa) =>
          tarifa.tipo_poliza === "basica" &&
          tarifaCoincideConRenta(tarifa, monto),
      ) ?? null;
    const plus =
      delInmueble.find(
        (tarifa) =>
          tarifa.tipo_poliza === "plus" &&
          tarifaCoincideConRenta(tarifa, monto),
      ) ?? null;

    if (!basica && !plus) {
      return [];
    }

    return [
      {
        tipoInmueble,
        titulo: tipoInmuebleLabels[tipoInmueble] ?? tipoInmueble,
        basica,
        plus,
      },
    ];
  });
}

export const TASA_IVA_REFERENCIA = 0.16;

export function calcularTotalConIva16(monto: number): number {
  return Math.round(monto * (1 + TASA_IVA_REFERENCIA) * 100) / 100;
}

export function formatearTituloEdicionTarifa(
  tarifa: Pick<
    TarifaTabulador,
    "tipo_inmueble" | "tipo_poliza" | "rango_renta_min" | "rango_renta_max"
  >,
): string {
  const poliza = tipoPolizaLabels[tarifa.tipo_poliza] ?? tarifa.tipo_poliza;
  const inmueble =
    tipoInmuebleLabels[tarifa.tipo_inmueble] ?? tarifa.tipo_inmueble;

  return `Editar Póliza ${poliza} · ${formatearRangoTarifa(
    tarifa.rango_renta_min,
    tarifa.rango_renta_max,
  )} · ${inmueble}`;
}

export function agruparTabulador(
  tarifas: TarifaTabulador[],
): GrupoTabulador[] {
  return ORDEN_GRUPOS.flatMap(({ tipoInmueble, tipoPoliza }) => {
    const delGrupo = tarifas
      .filter(
        (tarifa) =>
          tarifa.tipo_inmueble === tipoInmueble &&
          tarifa.tipo_poliza === tipoPoliza,
      )
      .sort((a, b) => {
        if (a.rango_renta_min !== b.rango_renta_min) {
          return a.rango_renta_min - b.rango_renta_min;
        }
        const maxA = a.rango_renta_max ?? Number.POSITIVE_INFINITY;
        const maxB = b.rango_renta_max ?? Number.POSITIVE_INFINITY;
        return maxA - maxB;
      });

    if (delGrupo.length === 0) {
      return [];
    }

    const titulo = `${tipoInmuebleLabels[tipoInmueble] ?? tipoInmueble} · Póliza ${
      tipoPolizaLabels[tipoPoliza] ?? tipoPoliza
    }`;

    return [
      {
        clave: `${tipoInmueble}-${tipoPoliza}` as ClaveGrupoTabulador,
        tipoInmueble,
        tipoPoliza,
        titulo,
        tarifas: delGrupo,
      },
    ];
  });
}

function parsearNumeroTarifaTexto(valor: string): number | null {
  const limpio = valor.replace(/[$,\s]/g, "").trim();
  if (limpio === "") {
    return null;
  }

  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : Number.NaN;
}

export function validarCambiosTarifa(
  entrada: CambiosTarifaEntrada,
): ResultadoCambiosTarifa {
  const min = entrada.rango_renta_min;
  const max = entrada.rango_renta_max;
  const monto = entrada.monto_poliza;
  const desde = entrada.vigente_desde;
  const hasta = entrada.vigente_hasta;

  if (!esNumeroValido(min) || min < 0 || min > MAX_MONTO_TARIFA) {
    return {
      ok: false,
      error: "El rango mínimo debe ser un número mayor o igual a 0.",
      campo: "rango_renta_min",
    };
  }

  if (max !== null) {
    if (!esNumeroValido(max)) {
      return {
        ok: false,
        error: "El rango máximo debe ser un número válido.",
        campo: "rango_renta_max",
      };
    }
    if (max > MAX_MONTO_TARIFA) {
      return {
        ok: false,
        error: "El rango máximo es demasiado alto.",
        campo: "rango_renta_max",
      };
    }
    if (max <= min) {
      return {
        ok: false,
        error: "El rango máximo debe ser mayor al rango mínimo.",
        campo: "rango_renta_max",
      };
    }
  }

  if (!esNumeroValido(monto) || monto < 0 || monto > MAX_MONTO_TARIFA) {
    return {
      ok: false,
      error: "El monto de póliza debe ser un número mayor o igual a 0.",
      campo: "monto_poliza",
    };
  }

  if (typeof desde !== "string" || !esFechaISOValida(desde)) {
    return {
      ok: false,
      error: "La vigencia inicial no es una fecha válida.",
      campo: "vigente_desde",
    };
  }

  let hastaNormalizada: string | null = null;

  if (hasta !== null) {
    if (typeof hasta !== "string" || !esFechaISOValida(hasta)) {
      return {
        ok: false,
        error: "La vigencia final no es una fecha válida.",
        campo: "vigente_hasta",
      };
    }
    if (hasta < desde) {
      return {
        ok: false,
        error: "La vigencia final no puede ser anterior a la inicial.",
        campo: "vigente_hasta",
      };
    }
    hastaNormalizada = hasta;
  }

  return {
    ok: true,
    cambios: {
      rango_renta_min: min,
      rango_renta_max: max,
      monto_poliza: monto,
      vigente_desde: desde,
      vigente_hasta: hastaNormalizada,
    },
  };
}

export function parsearCambiosTarifa(
  raw: CambiosTarifaFormulario,
): ResultadoCambiosTarifa {
  const hastaLimpia = raw.vigente_hasta.trim();

  return validarCambiosTarifa({
    rango_renta_min: parsearNumeroTarifaTexto(raw.rango_renta_min),
    rango_renta_max: parsearNumeroTarifaTexto(raw.rango_renta_max),
    monto_poliza: parsearNumeroTarifaTexto(raw.monto_poliza),
    vigente_desde: raw.vigente_desde.trim(),
    vigente_hasta: hastaLimpia === "" ? null : hastaLimpia,
  });
}

export function rangosSeTraslapan(
  aMin: number,
  aMax: number | null,
  bMin: number,
  bMax: number | null,
): boolean {
  const aEmpiezaAntesDeQueTermineB = bMax === null || aMin < bMax;
  const bEmpiezaAntesDeQueTermineA = aMax === null || bMin < aMax;
  return aEmpiezaAntesDeQueTermineB && bEmpiezaAntesDeQueTermineA;
}

export function vigenciasSeTraslapan(
  aDesde: string,
  aHasta: string | null,
  bDesde: string,
  bHasta: string | null,
): boolean {
  const aVigenteCuandoEmpiezaB = aHasta === null || aHasta >= bDesde;
  const bVigenteCuandoEmpiezaA = bHasta === null || bHasta >= aDesde;
  return aVigenteCuandoEmpiezaB && bVigenteCuandoEmpiezaA;
}

export function buscarTraslape(
  tarifas: TarifaTabulador[],
  candidata: TarifaCandidata,
): TarifaTabulador | null {
  for (const tarifa of tarifas) {
    if (candidata.id && tarifa.id === candidata.id) {
      continue;
    }
    if (
      tarifa.tipo_inmueble !== candidata.tipo_inmueble ||
      tarifa.tipo_poliza !== candidata.tipo_poliza
    ) {
      continue;
    }
    if (
      !vigenciasSeTraslapan(
        candidata.vigente_desde,
        candidata.vigente_hasta,
        tarifa.vigente_desde,
        tarifa.vigente_hasta,
      )
    ) {
      continue;
    }
    if (
      rangosSeTraslapan(
        candidata.rango_renta_min,
        candidata.rango_renta_max,
        tarifa.rango_renta_min,
        tarifa.rango_renta_max,
      )
    ) {
      return tarifa;
    }
  }

  return null;
}

export function mapearErrorTabulador(codigo: string | undefined): string {
  if (codigo === "23505") {
    return "Ya existe una tarifa con ese rango y vigencia.";
  }
  if (codigo === "23514") {
    return "Los datos de la tarifa no cumplen las reglas permitidas.";
  }
  if (codigo === "42501") {
    return "No tienes permisos para editar el tabulador.";
  }
  return "No se pudo guardar la tarifa. Intenta de nuevo.";
}
