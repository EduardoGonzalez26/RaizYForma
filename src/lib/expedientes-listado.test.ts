import { describe, expect, it } from "vitest";
import {
  construirCondicionIlike,
  construirCondicionesBusqueda,
  construirPatronIlike,
  construirUrlLista,
  derivarFilaLista,
  escaparPatronIlike,
  normalizarParametrosLista,
  paginasVisibles,
  siguienteOrden,
  textoResultados,
  type ExpedienteListaFila,
  type ParametrosLista,
} from "./expedientes-listado";

const UUID_1 = "11111111-1111-4111-8111-111111111111";
const UUID_2 = "22222222-2222-4222-8222-222222222222";

describe("normalizarParametrosLista", () => {
  it("usa defaults sensatos cuando faltan parámetros", () => {
    expect(normalizarParametrosLista({})).toEqual({
      q: "",
      estatus: null,
      orden: "creado",
      dir: "desc",
      pagina: 1,
    });
  });

  it("sanea valores inválidos y toma el primer valor de arreglos", () => {
    expect(
      normalizarParametrosLista({
        q: ["  RF-2026 ", "otra"],
        estatus: "invalido",
        orden: "invalido",
        dir: "invalido",
        pagina: "0",
      }),
    ).toEqual({
      q: "RF-2026",
      estatus: null,
      orden: "creado",
      dir: "desc",
      pagina: 1,
    });
  });

  it("usa dirección ascendente por defecto al ordenar por folio", () => {
    const params = normalizarParametrosLista({ orden: "folio" });
    expect(params.orden).toBe("folio");
    expect(params.dir).toBe("asc");
  });

  it("valida estatus y página numérica", () => {
    const params = normalizarParametrosLista({
      estatus: "aprobada",
      orden: "renta",
      dir: "asc",
      pagina: "3",
    });
    expect(params).toEqual({
      q: "",
      estatus: "aprobada",
      orden: "renta",
      dir: "asc",
      pagina: 3,
    });
    expect(normalizarParametrosLista({ pagina: "-5" }).pagina).toBe(1);
    expect(normalizarParametrosLista({ pagina: "abc" }).pagina).toBe(1);
  });
});

describe("construirUrlLista", () => {
  it("omite defaults y conserva filtros no vacíos", () => {
    const params: ParametrosLista = {
      q: " ",
      estatus: null,
      orden: "creado",
      dir: "desc",
      pagina: 1,
    };
    expect(construirUrlLista(params)).toBe("/panel/expedientes");

    expect(
      construirUrlLista({
        q: "Juan Pérez",
        estatus: "en_investigacion",
        orden: "folio",
        dir: "asc",
        pagina: 2,
      }),
    ).toBe(
      "/panel/expedientes?q=Juan+P%C3%A9rez&estatus=en_investigacion&orden=folio&pagina=2",
    );

    expect(
      construirUrlLista({
        q: "",
        estatus: null,
        orden: "folio",
        dir: "desc",
        pagina: 1,
      }),
    ).toBe("/panel/expedientes?orden=folio&dir=desc");
  });
});

describe("siguienteOrden", () => {
  it("alterna la dirección en la columna activa", () => {
    expect(siguienteOrden("creado", "desc", "creado")).toEqual({
      orden: "creado",
      dir: "asc",
    });
    expect(siguienteOrden("folio", "asc", "folio")).toEqual({
      orden: "folio",
      dir: "desc",
    });
  });

  it("aplica dirección por defecto al cambiar de columna", () => {
    expect(siguienteOrden("creado", "desc", "folio")).toEqual({
      orden: "folio",
      dir: "asc",
    });
    expect(siguienteOrden("folio", "asc", "renta")).toEqual({
      orden: "renta",
      dir: "desc",
    });
  });
});

describe("búsqueda ilike y filtro .or()", () => {
  it("escapa %, _ y \\ en el patrón", () => {
    expect(escaparPatronIlike("50%_\\")).toBe("50\\%\\_\\\\");
    expect(construirPatronIlike("50%_\\")).toBe("%50\\%\\_\\\\%");
  });

  it("entrecomilla valores con comas, paréntesis, comillas o espacios", () => {
    expect(construirCondicionIlike("folio", "RF-2026")).toBe(
      "folio.ilike.%RF-2026%",
    );
    expect(construirCondicionIlike("folio", "RF 2026")).toBe(
      'folio.ilike."%RF 2026%"',
    );
    expect(construirCondicionIlike("folio", 'a,b(c)"d')).toBe(
      'folio.ilike."%a,b(c)\\"d%"',
    );
    expect(construirCondicionIlike("datos->>inmueble_direccion", "Av. Paz 10")).toBe(
      'datos->>inmueble_direccion.ilike."%Av. Paz 10%"',
    );
  });

  it("arma condiciones seguras con solo folio si no hay IDs", () => {
    expect(construirCondicionesBusqueda("Juan", [], [])).toEqual([
      "folio.ilike.%Juan%",
    ]);
  });

  it("incluye IDs válidos únicos de expedientes y asesores", () => {
    expect(
      construirCondicionesBusqueda(
        "Juan",
        [UUID_1, UUID_1, "no-es-uuid", null],
        [UUID_2, "x"],
      ),
    ).toEqual([
      "folio.ilike.%Juan%",
      `id.in.(${UUID_1})`,
      `asesor_id.in.(${UUID_2})`,
    ]);
  });
});

describe("derivarFilaLista", () => {
  const base: ExpedienteListaFila = {
    id: UUID_1,
    folio: "RF-2026-0001",
    tipo_inmueble: "habitacional",
    tipo_poliza: "basica",
    estatus: "aprobado",
    monto_renta: 10000,
    monto_poliza: 5000,
    created_at: "2026-12-01T10:00:00Z",
    asesor: { nombre: "Asesor" },
    actores: [
      {
        rol: "arrendador",
        nombre: "Propietario Ejemplo",
        datos: { inmueble_direccion: "Av. Reforma 123, CDMX" },
      },
      { rol: "inquilino", nombre: "Inquilino Ejemplo", datos: {} },
    ],
  };

  it("prioriza inquilino y dirección del arrendador", () => {
    const vista = derivarFilaLista(base);
    expect(vista.clienteNombre).toBe("Inquilino Ejemplo");
    expect(vista.clienteSecundario).toBe("Av. Reforma 123, CDMX");
  });

  it("usa propietario si falta dirección", () => {
    const vista = derivarFilaLista({
      ...base,
      actores: [
        { rol: "arrendador", nombre: "Propietario Ejemplo", datos: {} },
        { rol: "inquilino", nombre: "Inquilino Ejemplo", datos: {} },
      ],
    });
    expect(vista.clienteSecundario).toBe("Propietario: Propietario Ejemplo");
  });

  it("usa fallbacks discretos cuando faltan actores o dirección", () => {
    const vista = derivarFilaLista({
      ...base,
      actores: null,
    });
    expect(vista.clienteNombre).toBe("RF-2026-0001");
    expect(vista.clienteSecundario).toBe("Sin dirección registrada");
  });

  it("cae al nombre del arrendador si falta inquilino", () => {
    const vista = derivarFilaLista({
      ...base,
      actores: [
        {
          rol: "arrendador",
          nombre: "Propietario Ejemplo",
          datos: { inmueble_direccion: "Calle 1" },
        },
      ],
    });
    expect(vista.clienteNombre).toBe("Propietario Ejemplo");
    expect(vista.clienteSecundario).toBe("Calle 1");
  });
});

describe("textoResultados y paginación", () => {
  it("muestra rango, caso único y cero", () => {
    expect(textoResultados({ pagina: 1, tamano: 10, total: 0 })).toBe(
      "Mostrando 0 de 0 expedientes",
    );
    expect(textoResultados({ pagina: 1, tamano: 10, total: 1 })).toBe(
      "Mostrando 1 de 1 expediente",
    );
    expect(textoResultados({ pagina: 1, tamano: 10, total: 23 })).toBe(
      "Mostrando 1–10 de 23 expedientes",
    );
    expect(textoResultados({ pagina: 3, tamano: 10, total: 23 })).toBe(
      "Mostrando 21–23 de 23 expedientes",
    );
  });

  it("genera páginas visibles con elipsis", () => {
    expect(paginasVisibles(2, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginasVisibles(1, 12)).toEqual([1, 2, 3, 4, "elipsis", 12]);
    expect(paginasVisibles(6, 12)).toEqual([
      1,
      "elipsis",
      5,
      6,
      7,
      "elipsis",
      12,
    ]);
    expect(paginasVisibles(12, 12)).toEqual([
      1,
      "elipsis",
      9,
      10,
      11,
      12,
    ]);
  });
});
