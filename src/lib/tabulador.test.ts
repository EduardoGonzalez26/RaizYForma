import { describe, expect, it } from "vitest";
import {
  agruparTabulador,
  buscarTraslape,
  calcularTotalConIva16,
  construirComparativaInmueble,
  construirUrlTabulador,
  esVigenciaGeneral,
  filtrarTabulador,
  formatearRangoTarifa,
  formatearTituloEdicionTarifa,
  formatearVigenciaTarifa,
  interpretarConsultaTabulador,
  mapearErrorTabulador,
  montoEnRangoRenta,
  normalizarParametrosTabulador,
  normalizarTarifa,
  obtenerSimulacionRenta,
  obtenerVigenciaGeneral,
  parametrosTabuladorIguales,
  parsearCambiosTarifa,
  tarifaCoincideConRenta,
  validarCambiosTarifa,
  type TarifaTabulador,
} from "./tabulador";

function tarifa(
  overrides: Partial<TarifaTabulador> & { id: string },
): TarifaTabulador {
  return {
    tipo_inmueble: "habitacional",
    tipo_poliza: "basica",
    rango_renta_min: 0,
    rango_renta_max: 7000,
    monto_poliza: 3100,
    vigente_desde: "2027-01-01",
    vigente_hasta: null,
    ...overrides,
  };
}

const HAB_BASICA_1 = tarifa({ id: "h-b-1" });
const HAB_PLUS_1 = tarifa({
  id: "h-p-1",
  tipo_poliza: "plus",
  monto_poliza: 5100,
});
const HAB_BASICA_2 = tarifa({
  id: "h-b-2",
  rango_renta_min: 10000,
  rango_renta_max: 15000,
  monto_poliza: 4250,
});
const HAB_PLUS_2 = tarifa({
  id: "h-p-2",
  tipo_poliza: "plus",
  rango_renta_min: 15000,
  rango_renta_max: 20000,
  monto_poliza: 7300,
});
const COM_BASICA_1 = tarifa({
  id: "c-b-1",
  tipo_inmueble: "comercial",
  monto_poliza: 4700,
});
const COM_PLUS_2 = tarifa({
  id: "c-p-2",
  tipo_inmueble: "comercial",
  tipo_poliza: "plus",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 8000,
});

const TARIFAS = [
  HAB_BASICA_1,
  HAB_PLUS_1,
  HAB_BASICA_2,
  HAB_PLUS_2,
  COM_BASICA_1,
  COM_PLUS_2,
];

describe("formato de tarifas", () => {
  it("formatea rangos (min, max] sin la palabra Hasta", () => {
    expect(formatearRangoTarifa(0, 7000)).toBe("$0.00–$7,000.00");
    expect(formatearRangoTarifa(7000, 10000)).toBe(
      "$7,000.01–$10,000.00",
    );
    expect(formatearRangoTarifa(50000, null)).toBe("Más de $50,000.00");
  });

  it("formatea vigencias abiertas y cerradas", () => {
    expect(formatearVigenciaTarifa("2027-01-01", null)).toBe(
      "Desde 01/01/2027",
    );
    expect(formatearVigenciaTarifa("2027-01-01", "2027-12-31")).toBe(
      "01/01/2027 – 31/12/2027",
    );
  });

  it("formatea el título de edición con póliza, rango e inmueble", () => {
    expect(formatearTituloEdicionTarifa(HAB_BASICA_1)).toBe(
      "Editar Póliza Básica · $0.00–$7,000.00 · Habitacional",
    );
    expect(formatearTituloEdicionTarifa(COM_PLUS_2)).toBe(
      "Editar Póliza Plus · $7,000.01–$10,000.00 · Comercial",
    );
  });

  it("normaliza filas crudas y rechaza valores inválidos", () => {
    const normalizada = normalizarTarifa({
      id: "x",
      tipo_inmueble: "habitacional",
      tipo_poliza: "plus",
      rango_renta_min: "7000.00",
      rango_renta_max: "10000.00",
      monto_poliza: "5750.00",
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
    });

    expect(normalizada).toEqual({
      id: "x",
      tipo_inmueble: "habitacional",
      tipo_poliza: "plus",
      rango_renta_min: 7000,
      rango_renta_max: 10000,
      monto_poliza: 5750,
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
    });

    expect(
      normalizarTarifa({
        id: "x",
        tipo_inmueble: "otro",
        tipo_poliza: "plus",
        rango_renta_min: 0,
        rango_renta_max: 7000,
        monto_poliza: 3100,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();
    expect(
      normalizarTarifa({
        id: "x",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: "abc",
        rango_renta_max: 7000,
        monto_poliza: 3100,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();
  });
});

describe("parámetros y URL del tabulador", () => {
  it("normaliza búsqueda y usa Habitacional como inmueble por defecto", () => {
    expect(
      normalizarParametrosTabulador({
        q: "  habitacional plus  ",
        inmueble: "comercial",
      }),
    ).toEqual({ q: "habitacional plus", inmueble: "comercial" });

    expect(
      normalizarParametrosTabulador({
        q: ["primero", "segundo"],
        inmueble: ["todos"],
      }),
    ).toEqual({ q: "primero", inmueble: "todos" });

    expect(normalizarParametrosTabulador({ inmueble: "otro" })).toEqual({
      q: "",
      inmueble: "habitacional",
    });

    expect(normalizarParametrosTabulador({ q: "x".repeat(300) }).q).toHaveLength(
      120,
    );

    expect(normalizarParametrosTabulador({})).toEqual({
      q: "",
      inmueble: "habitacional",
    });
  });

  it("construye la URL omitiendo Habitacional por defecto", () => {
    expect(
      construirUrlTabulador({ q: "", inmueble: "habitacional" }),
    ).toBe("/panel/tabulador");
    expect(
      construirUrlTabulador({ q: "plus", inmueble: "habitacional" }),
    ).toBe("/panel/tabulador?q=plus");
    expect(
      construirUrlTabulador({ q: "", inmueble: "comercial" }),
    ).toBe("/panel/tabulador?inmueble=comercial");
    expect(
      construirUrlTabulador({ q: "habitacional plus", inmueble: "todos" }),
    ).toBe("/panel/tabulador?q=habitacional+plus&inmueble=todos");
  });

  it("compara parámetros normalizados", () => {
    expect(
      parametrosTabuladorIguales(
        { q: "plus", inmueble: "comercial" },
        { q: "plus", inmueble: "comercial" },
      ),
    ).toBe(true);
    expect(
      parametrosTabuladorIguales(
        { q: "plus", inmueble: "comercial" },
        { q: "plus", inmueble: "habitacional" },
      ),
    ).toBe(false);
  });
});

describe("interpretación de la consulta del simulador", () => {
  it("detecta consulta vacía", () => {
    expect(interpretarConsultaTabulador("")).toEqual({
      tipo: "vacia",
      texto: "",
    });
    expect(interpretarConsultaTabulador("   ")).toEqual({
      tipo: "vacia",
      texto: "",
    });
  });

  it("interpreta formatos monetarios y numéricos claros como monto", () => {
    expect(interpretarConsultaTabulador("18500")).toMatchObject({
      tipo: "monto",
      valor: 18500,
    });
    expect(interpretarConsultaTabulador("$18,500")).toMatchObject({
      tipo: "monto",
      valor: 18500,
    });
    expect(interpretarConsultaTabulador("18,500.00")).toMatchObject({
      tipo: "monto",
      valor: 18500,
    });
    expect(interpretarConsultaTabulador("$ 18500")).toMatchObject({
      tipo: "monto",
      valor: 18500,
    });
    expect(interpretarConsultaTabulador("0")).toMatchObject({
      tipo: "monto",
      valor: 0,
    });
    expect(interpretarConsultaTabulador("$0.00")).toMatchObject({
      tipo: "monto",
      valor: 0,
    });
    expect(interpretarConsultaTabulador("2027.00")).toMatchObject({
      tipo: "monto",
      valor: 2027,
    });
    expect(interpretarConsultaTabulador("$2,027")).toMatchObject({
      tipo: "monto",
      valor: 2027,
    });
  });

  it("trata un año de 4 dígitos sin formato como texto de vigencia", () => {
    expect(interpretarConsultaTabulador("2027")).toMatchObject({
      tipo: "texto",
      terminos: ["2027"],
    });
    expect(interpretarConsultaTabulador("1900")).toMatchObject({
      tipo: "texto",
    });
    expect(interpretarConsultaTabulador("2100")).toMatchObject({
      tipo: "texto",
    });
    expect(interpretarConsultaTabulador("1899")).toMatchObject({
      tipo: "monto",
      valor: 1899,
    });
    expect(interpretarConsultaTabulador("2101")).toMatchObject({
      tipo: "monto",
      valor: 2101,
    });
  });

  it("trata texto normal y formatos ambiguos como búsqueda de texto", () => {
    const consulta = interpretarConsultaTabulador("COMERCIAL plus");
    expect(consulta).toMatchObject({ tipo: "texto" });
    if (consulta.tipo === "texto") {
      expect(consulta.terminos).toEqual(["comercial", "plus"]);
    }

    expect(interpretarConsultaTabulador("póliza plus")).toMatchObject({
      tipo: "texto",
    });
    expect(interpretarConsultaTabulador("18,50")).toMatchObject({
      tipo: "texto",
    });
    expect(interpretarConsultaTabulador("-500")).toMatchObject({
      tipo: "texto",
    });
    expect(interpretarConsultaTabulador("12/2027")).toMatchObject({
      tipo: "texto",
    });
  });
});

describe("filtro del tabulador", () => {
  it("filtra por inmueble con Habitacional por defecto y Todos sin filtro", () => {
    expect(
      filtrarTabulador(TARIFAS, { q: "", inmueble: "habitacional" }).map(
        (t) => t.id,
      ),
    ).toEqual(["h-b-1", "h-p-1", "h-b-2", "h-p-2"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "", inmueble: "comercial" }).map(
        (t) => t.id,
      ),
    ).toEqual(["c-b-1", "c-p-2"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "", inmueble: "todos" }),
    ).toHaveLength(TARIFAS.length);
  });

  it("busca por texto sin distinguir acentos ni mayúsculas", () => {
    expect(
      filtrarTabulador(TARIFAS, { q: "COMERCIAL plus", inmueble: "todos" }).map(
        (t) => t.id,
      ),
    ).toEqual(["c-p-2"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "basica", inmueble: "todos" }).map(
        (t) => t.id,
      ),
    ).toEqual(["h-b-1", "h-b-2", "c-b-1"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "póliza plus", inmueble: "todos" }).map(
        (t) => t.id,
      ),
    ).toEqual(["h-p-1", "h-p-2", "c-p-2"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "2027", inmueble: "comercial" }).map(
        (t) => t.id,
      ),
    ).toEqual(["c-b-1", "c-p-2"]);

    expect(
      filtrarTabulador(TARIFAS, { q: "2026", inmueble: "todos" }),
    ).toEqual([]);
  });

  it("con una renta numérica no filtra filas; conserva todas las del inmueble", () => {
    expect(
      filtrarTabulador(TARIFAS, { q: "15000", inmueble: "todos" }),
    ).toHaveLength(TARIFAS.length);
    expect(
      filtrarTabulador(TARIFAS, { q: "15000", inmueble: "habitacional" }),
    ).toHaveLength(4);
    expect(
      filtrarTabulador(TARIFAS, { q: "$10,000", inmueble: "comercial" }),
    ).toHaveLength(2);
    expect(
      filtrarTabulador(TARIFAS, { q: "4250", inmueble: "todos" }),
    ).toHaveLength(TARIFAS.length);
  });

  it("combina búsqueda de texto con filtro de inmueble y devuelve vacío si nada coincide", () => {
    expect(
      filtrarTabulador(TARIFAS, { q: "15000", inmueble: "todos" }),
    ).toHaveLength(TARIFAS.length);

    expect(
      filtrarTabulador(TARIFAS, { q: "inexistente", inmueble: "todos" }),
    ).toEqual([]);

    expect(
      filtrarTabulador(TARIFAS, { q: "plus", inmueble: "comercial" }).map(
        (t) => t.id,
      ),
    ).toEqual(["c-p-2"]);
  });

  it("evalúa la renta con intervalos (min, max] y rangos sin tope", () => {
    expect(montoEnRangoRenta(0, 0, 7000)).toBe(false);
    expect(montoEnRangoRenta(0.01, 0, 7000)).toBe(true);
    expect(montoEnRangoRenta(7000, 0, 7000)).toBe(true);
    expect(montoEnRangoRenta(7000.01, 0, 7000)).toBe(false);
    expect(montoEnRangoRenta(50000, 50000, null)).toBe(false);
    expect(montoEnRangoRenta(50000.01, 50000, null)).toBe(true);
    expect(tarifaCoincideConRenta(HAB_BASICA_1, 7000)).toBe(true);
    expect(tarifaCoincideConRenta(HAB_BASICA_1, 7000.01)).toBe(false);
  });
});

describe("vigencia general", () => {
  it("devuelve null sin tarifas", () => {
    expect(obtenerVigenciaGeneral([])).toBeNull();
  });

  it("elige la vigencia más frecuente y marca excepciones", () => {
    const tarifas = [
      tarifa({ id: "1", vigente_desde: "2027-01-01", vigente_hasta: null }),
      tarifa({ id: "2", vigente_desde: "2027-01-01", vigente_hasta: null }),
      tarifa({
        id: "3",
        vigente_desde: "2027-01-01",
        vigente_hasta: "2027-12-31",
      }),
    ];
    const general = obtenerVigenciaGeneral(tarifas);

    expect(general).toMatchObject({
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
      etiqueta: "Desde 01/01/2027",
    });
    expect(esVigenciaGeneral(tarifas[0], general)).toBe(true);
    expect(esVigenciaGeneral(tarifas[2], general)).toBe(false);
  });

  it("desempata por la vigencia más reciente y luego abierta", () => {
    const general = obtenerVigenciaGeneral([
      tarifa({
        id: "a",
        vigente_desde: "2027-01-01",
        vigente_hasta: "2027-12-31",
      }),
      tarifa({
        id: "b",
        vigente_desde: "2028-01-01",
        vigente_hasta: "2028-12-31",
      }),
    ]);
    expect(general?.vigente_desde).toBe("2028-01-01");

    const abierta = obtenerVigenciaGeneral([
      tarifa({
        id: "c",
        vigente_desde: "2028-01-01",
        vigente_hasta: "2028-12-31",
      }),
      tarifa({
        id: "d",
        vigente_desde: "2028-01-01",
        vigente_hasta: null,
      }),
    ]);
    expect(abierta?.vigente_hasta).toBeNull();
  });
});

describe("comparativa por inmueble", () => {
  it("aloja Básica y Plus en filas alineadas cuando los rangos coinciden", () => {
    const comparativas = construirComparativaInmueble([
      HAB_BASICA_1,
      HAB_PLUS_1,
      tarifa({
        id: "h-b-2",
        rango_renta_min: 7000,
        rango_renta_max: 10000,
        monto_poliza: 3500,
      }),
      tarifa({
        id: "h-p-2",
        tipo_poliza: "plus",
        rango_renta_min: 7000,
        rango_renta_max: 10000,
        monto_poliza: 5500,
      }),
    ]);

    expect(comparativas).toHaveLength(1);
    expect(comparativas[0].modo).toBe("comparativa");
    expect(comparativas[0].filas).toHaveLength(2);
    expect(comparativas[0].filas[0]).toMatchObject({
      rango_renta_min: 0,
      rango_renta_max: 7000,
      basica: { id: "h-b-1" },
      plus: { id: "h-p-1" },
    });
    expect(comparativas[0].filas[1]).toMatchObject({
      basica: { id: "h-b-2" },
      plus: { id: "h-p-2" },
    });
  });

  it("usa fallback por póliza si los conjuntos de rangos difieren o falta una", () => {
    const comparativas = construirComparativaInmueble(TARIFAS);
    const habitacional = comparativas.find(
      (c) => c.tipoInmueble === "habitacional",
    );
    const comercial = comparativas.find((c) => c.tipoInmueble === "comercial");

    expect(habitacional?.modo).toBe("fallback");
    expect(habitacional?.filas).toEqual([]);
    expect(habitacional?.basica.map((t) => t.id)).toEqual([
      "h-b-1",
      "h-b-2",
    ]);
    expect(habitacional?.plus.map((t) => t.id)).toEqual(["h-p-1", "h-p-2"]);

    expect(comercial?.modo).toBe("fallback");
    expect(comercial?.basica.map((t) => t.id)).toEqual(["c-b-1"]);
    expect(comercial?.plus.map((t) => t.id)).toEqual(["c-p-2"]);
  });

  it("omite inmuebles sin tarifas y ordena listas por rango", () => {
    expect(construirComparativaInmueble([])).toEqual([]);
    const comparativas = construirComparativaInmueble([COM_PLUS_2]);
    expect(comparativas).toHaveLength(1);
    expect(comparativas[0].titulo).toBe("Comercial");
    expect(comparativas[0].vigenciaGeneral?.etiqueta).toBe(
      "Desde 01/01/2027",
    );
  });
});

describe("simulación de renta", () => {
  const ALINEADAS = [
    HAB_BASICA_1,
    HAB_PLUS_1,
    tarifa({
      id: "h-b-2",
      rango_renta_min: 10000,
      rango_renta_max: 15000,
      monto_poliza: 4250,
    }),
    tarifa({
      id: "h-p-2",
      tipo_poliza: "plus",
      rango_renta_min: 10000,
      rango_renta_max: 15000,
      monto_poliza: 6250,
    }),
    COM_BASICA_1,
    tarifa({
      id: "c-p-1",
      tipo_inmueble: "comercial",
      tipo_poliza: "plus",
      rango_renta_min: 0,
      rango_renta_max: 7000,
      monto_poliza: 7700,
    }),
  ];

  it("devuelve montos reales de Básica y Plus por inmueble visible", () => {
    const resultado = obtenerSimulacionRenta(ALINEADAS, 12000);
    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      tipoInmueble: "habitacional",
      titulo: "Habitacional",
      basica: { id: "h-b-2", monto_poliza: 4250 },
      plus: { id: "h-p-2", monto_poliza: 6250 },
    });
  });

  it("indica póliza faltante con null y respeta límites (min, max]", () => {
    const soloBasica = obtenerSimulacionRenta(
      [tarifa({ id: "solo-b", rango_renta_min: 0, rango_renta_max: 7000 })],
      7000,
    );
    expect(soloBasica).toHaveLength(1);
    expect(soloBasica[0].basica?.id).toBe("solo-b");
    expect(soloBasica[0].plus).toBeNull();

    expect(obtenerSimulacionRenta(ALINEADAS, 0)).toEqual([]);
    expect(obtenerSimulacionRenta(ALINEADAS, 7000)).toHaveLength(2);
    expect(obtenerSimulacionRenta(ALINEADAS, 7000.01)).toHaveLength(0);
  });

  it("calcula el total de referencia con IVA 16%", () => {
    expect(calcularTotalConIva16(3100)).toBe(3596);
    expect(calcularTotalConIva16(3100.5)).toBe(3596.58);
  });
});

describe("agrupación del tabulador", () => {
  it("agrupa en orden fijo por inmueble y póliza, y ordena por rango", () => {
    const invertidas = [...TARIFAS].reverse();
    const grupos = agruparTabulador(invertidas);

    expect(grupos.map((g) => g.titulo)).toEqual([
      "Habitacional · Póliza Básica",
      "Habitacional · Póliza Plus",
      "Comercial · Póliza Básica",
      "Comercial · Póliza Plus",
    ]);
    expect(grupos.map((g) => g.clave)).toEqual([
      "habitacional-basica",
      "habitacional-plus",
      "comercial-basica",
      "comercial-plus",
    ]);
    expect(grupos[0].tarifas.map((t) => t.id)).toEqual(["h-b-1", "h-b-2"]);
    expect(grupos[1].tarifas.map((t) => t.id)).toEqual(["h-p-1", "h-p-2"]);
  });

  it("omite grupos vacíos", () => {
    const grupos = agruparTabulador([COM_PLUS_2]);
    expect(grupos).toHaveLength(1);
    expect(grupos[0].titulo).toBe("Comercial · Póliza Plus");
  });
});

describe("validación de cambios de tarifa", () => {
  const valida = {
    rango_renta_min: 7000,
    rango_renta_max: 10000,
    monto_poliza: 5750,
    vigente_desde: "2027-01-01",
    vigente_hasta: null,
  };

  it("acepta cambios válidos con y sin límites opcionales", () => {
    expect(validarCambiosTarifa(valida)).toEqual({
      ok: true,
      cambios: valida,
    });

    expect(
      validarCambiosTarifa({
        ...valida,
        rango_renta_max: null,
        vigente_hasta: "2027-12-31",
      }),
    ).toEqual({
      ok: true,
      cambios: {
        ...valida,
        rango_renta_max: null,
        vigente_hasta: "2027-12-31",
      },
    });
  });

  it("rechaza rangos, montos y fechas inválidas con su campo", () => {
    expect(
      validarCambiosTarifa({ ...valida, rango_renta_min: -1 }),
    ).toMatchObject({ ok: false, campo: "rango_renta_min" });

    expect(
      validarCambiosTarifa({ ...valida, rango_renta_max: 7000 }),
    ).toMatchObject({
      ok: false,
      campo: "rango_renta_max",
      error: "El rango máximo debe ser mayor al rango mínimo.",
    });

    expect(
      validarCambiosTarifa({ ...valida, rango_renta_max: "10000" }),
    ).toMatchObject({ ok: false, campo: "rango_renta_max" });

    expect(
      validarCambiosTarifa({ ...valida, monto_poliza: -0.01 }),
    ).toMatchObject({ ok: false, campo: "monto_poliza" });

    expect(
      validarCambiosTarifa({ ...valida, rango_renta_min: Number.NaN }),
    ).toMatchObject({ ok: false, campo: "rango_renta_min" });

    expect(
      validarCambiosTarifa({ ...valida, vigente_desde: "2027-02-30" }),
    ).toMatchObject({ ok: false, campo: "vigente_desde" });

    expect(
      validarCambiosTarifa({ ...valida, vigente_hasta: "2026-12-31" }),
    ).toMatchObject({
      ok: false,
      campo: "vigente_hasta",
      error: "La vigencia final no puede ser anterior a la inicial.",
    });

    expect(
      validarCambiosTarifa({ ...valida, vigente_hasta: "2027-13-01" }),
    ).toMatchObject({ ok: false, campo: "vigente_hasta" });
  });

  it("parsea los campos de texto del formulario", () => {
    expect(
      parsearCambiosTarifa({
        rango_renta_min: "$7,000.00",
        rango_renta_max: "10,000",
        monto_poliza: "3,100.50",
        vigente_desde: "2027-01-01",
        vigente_hasta: "",
      }),
    ).toEqual({
      ok: true,
      cambios: {
        rango_renta_min: 7000,
        rango_renta_max: 10000,
        monto_poliza: 3100.5,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      },
    });

    expect(
      parsearCambiosTarifa({
        rango_renta_min: "",
        rango_renta_max: "",
        monto_poliza: "3100",
        vigente_desde: "2027-01-01",
        vigente_hasta: "",
      }),
    ).toMatchObject({ ok: false, campo: "rango_renta_min" });

    expect(
      parsearCambiosTarifa({
        rango_renta_min: "0",
        rango_renta_max: "abc",
        monto_poliza: "3100",
        vigente_desde: "2027-01-01",
        vigente_hasta: "",
      }),
    ).toMatchObject({ ok: false, campo: "rango_renta_max" });
  });
});

describe("detección de traslapes", () => {
  const R1 = tarifa({ id: "a", rango_renta_min: 0, rango_renta_max: 7000 });
  const R2 = tarifa({
    id: "b",
    rango_renta_min: 7000,
    rango_renta_max: 10000,
  });

  it("detecta traslape de rango en el mismo tipo y póliza", () => {
    const conflicto = buscarTraslape([R1, R2], {
      id: "c",
      tipo_inmueble: "habitacional",
      tipo_poliza: "basica",
      rango_renta_min: 6500,
      rango_renta_max: 12000,
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
    });

    expect(conflicto?.id).toBe("a");
  });

  it("permite rangos adyacentes y la misma fila editada", () => {
    expect(
      buscarTraslape([R1, R2], {
        id: "c",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 10000,
        rango_renta_max: 15000,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();

    expect(
      buscarTraslape([R1, R2], {
        id: "a",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 0,
        rango_renta_max: 7000,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();
  });

  it("ignora filas de otro inmueble o póliza", () => {
    const base = {
      id: "c",
      rango_renta_min: 0,
      rango_renta_max: 7000,
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
    };

    expect(
      buscarTraslape([R1], {
        ...base,
        tipo_inmueble: "comercial",
        tipo_poliza: "basica",
      }),
    ).toBeNull();
    expect(
      buscarTraslape([R1], {
        ...base,
        tipo_inmueble: "habitacional",
        tipo_poliza: "plus",
      }),
    ).toBeNull();
  });

  it("considera la vigencia de ambas filas", () => {
    const vigente2027 = tarifa({
      id: "v1",
      vigente_desde: "2027-01-01",
      vigente_hasta: "2027-12-31",
    });

    expect(
      buscarTraslape([vigente2027], {
        id: "v2",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 0,
        rango_renta_max: 7000,
        vigente_desde: "2028-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();

    expect(
      buscarTraslape([vigente2027], {
        id: "v3",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 0,
        rango_renta_max: 7000,
        vigente_desde: "2027-12-31",
        vigente_hasta: "2028-06-30",
      })?.id,
    ).toBe("v1");

    const abierta = tarifa({
      id: "v4",
      vigente_desde: "2027-01-01",
      vigente_hasta: null,
    });

    expect(
      buscarTraslape([abierta], {
        id: "v5",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 0,
        rango_renta_max: 7000,
        vigente_desde: "2030-01-01",
        vigente_hasta: null,
      })?.id,
    ).toBe("v4");
  });

  it("detecta traslapes con rangos sin tope", () => {
    const abierta = tarifa({
      id: "o1",
      rango_renta_min: 50000,
      rango_renta_max: null,
    });

    expect(
      buscarTraslape([abierta], {
        id: "o2",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 60000,
        rango_renta_max: null,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      })?.id,
    ).toBe("o1");

    expect(
      buscarTraslape([abierta], {
        id: "o3",
        tipo_inmueble: "habitacional",
        tipo_poliza: "basica",
        rango_renta_min: 45000,
        rango_renta_max: 50000,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      }),
    ).toBeNull();
  });
});

describe("mapeo de errores de base de datos", () => {
  it("traduce códigos conocidos a mensajes legibles", () => {
    expect(mapearErrorTabulador("23505")).toContain("Ya existe");
    expect(mapearErrorTabulador("23514")).toContain("reglas");
    expect(mapearErrorTabulador("42501")).toContain("permisos");
    expect(mapearErrorTabulador(undefined)).toContain("Intenta de nuevo");
  });
});
