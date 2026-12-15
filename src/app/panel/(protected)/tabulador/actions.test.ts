import { beforeEach, describe, expect, it, vi } from "vitest";
import { actualizarTarifa } from "./actions";
import type { ActualizarTarifaInput } from "./types";

const { createClientMock, revalidatePathMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

type Respuesta = { data: unknown; error: unknown };

type MockSupabaseConfig = {
  user?: { id: string } | null;
  perfil?: Respuesta;
  tarifas?: Respuesta[];
  auditoria?: Respuesta;
};

const INPUT: ActualizarTarifaInput = {
  id: "11111111-1111-4111-8111-111111111111",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 5750,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const ACTUAL = {
  id: INPUT.id,
  tipo_inmueble: "habitacional",
  tipo_poliza: "plus",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 5100,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

function crearBuilder(
  obtenerResultado: () => Respuesta,
  tabla: string,
  updates: Record<string, unknown>[],
  auditorias: Record<string, unknown>[],
) {
  let resultado: Respuesta | null = null;
  const obtener = () => {
    if (!resultado) {
      resultado = obtenerResultado();
    }
    return resultado;
  };

  const builder: Record<string, unknown> = {};
  builder.select = vi.fn(() => builder);
  builder.eq = vi.fn(() => builder);
  builder.neq = vi.fn(() => builder);
  builder.update = vi.fn((valores: Record<string, unknown>) => {
    if (tabla === "tabulador_poliza") {
      updates.push(valores);
    }
    return builder;
  });
  builder.insert = vi.fn((valores: Record<string, unknown>) => {
    if (tabla === "auditoria") {
      auditorias.push(valores);
    }
    return builder;
  });
  builder.maybeSingle = vi.fn(() => Promise.resolve(obtener()));
  builder.then = (
    onFulfilled: (valor: Respuesta) => unknown,
    onRejected?: (motivo: unknown) => unknown,
  ) => Promise.resolve(obtener()).then(onFulfilled, onRejected);

  return builder;
}

function crearMockSupabase(config: MockSupabaseConfig) {
  const updates: Record<string, unknown>[] = [];
  const auditorias: Record<string, unknown>[] = [];
  const colas: Record<string, Respuesta[]> = {
    profiles: [config.perfil ?? { data: null, error: null }],
    tabulador_poliza: [...(config.tarifas ?? [])],
    auditoria: [config.auditoria ?? { data: null, error: null }],
  };

  const from = vi.fn((tabla: string) =>
    crearBuilder(
      () => colas[tabla]?.shift() ?? { data: null, error: null },
      tabla,
      updates,
      auditorias,
    ),
  );

  const client = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: config.user === undefined ? { id: "user-admin" } : config.user,
        },
      }),
    },
    from,
  };

  return { client, from, updates, auditorias };
}

describe("actualizarTarifa", () => {
  beforeEach(() => {
    createClientMock.mockReset();
    revalidatePathMock.mockReset();
  });

  it("rechaza la edición si no hay sesión", async () => {
    const mock = crearMockSupabase({ user: null });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa(INPUT);

    expect(resultado).toEqual({
      ok: false,
      error: "Tu sesión expiró. Vuelve a iniciar sesión.",
    });
    expect(mock.from).not.toHaveBeenCalled();
  });

  it("rechaza a usuarios cuyo perfil no es admin", async () => {
    const mock = crearMockSupabase({
      perfil: { data: { rol: "operador", activo: true }, error: null },
    });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa(INPUT);

    expect(resultado).toEqual({
      ok: false,
      error: "Solo un administrador puede editar el tabulador.",
    });
    expect(mock.from).toHaveBeenCalledTimes(1);
    expect(mock.updates).toHaveLength(0);
  });

  it("rechaza datos inválidos antes de consultar tarifas", async () => {
    const mock = crearMockSupabase({
      perfil: { data: { rol: "admin", activo: true }, error: null },
    });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa({
      ...INPUT,
      rango_renta_max: 5000,
    });

    expect(resultado).toEqual({
      ok: false,
      error: "El rango máximo debe ser mayor al rango mínimo.",
    });
    expect(mock.from).toHaveBeenCalledTimes(1);
    expect(mock.updates).toHaveLength(0);
  });

  it("rechaza rangos que se traslapan con otra tarifa", async () => {
    const hermanas = [
      {
        ...ACTUAL,
        id: "22222222-2222-4222-8222-222222222222",
        rango_renta_min: 6500,
        rango_renta_max: 12000,
      },
    ];
    const mock = crearMockSupabase({
      perfil: { data: { rol: "admin", activo: true }, error: null },
      tarifas: [
        { data: ACTUAL, error: null },
        { data: hermanas, error: null },
      ],
    });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa(INPUT);

    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(resultado.error).toContain("se traslapa");
    }
    expect(mock.updates).toHaveLength(0);
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it("actualiza, audita y revalida cuando un admin guarda cambios válidos", async () => {
    const hermanas = [
      {
        ...ACTUAL,
        id: "22222222-2222-4222-8222-222222222222",
        rango_renta_min: 10000,
        rango_renta_max: 15000,
      },
    ];
    const mock = crearMockSupabase({
      perfil: { data: { rol: "admin", activo: true }, error: null },
      tarifas: [
        { data: ACTUAL, error: null },
        { data: hermanas, error: null },
        { data: { id: INPUT.id }, error: null },
      ],
    });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa(INPUT);

    expect(resultado).toEqual({ ok: true });
    expect(mock.updates).toEqual([
      {
        rango_renta_min: 7000,
        rango_renta_max: 10000,
        monto_poliza: 5750,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      },
    ]);
    expect(mock.auditorias).toHaveLength(1);
    expect(mock.auditorias[0]).toMatchObject({
      accion: "actualizar_tabulador",
      entidad: "tabulador_poliza",
      entidad_id: INPUT.id,
      actor_tipo: "personal",
      actor_id: "user-admin",
      metadata: {
        antes: { monto_poliza: 5100 },
        despues: { monto_poliza: 5750 },
      },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/panel/tabulador");
  });

  it("reporta tarifa inexistente sin actualizar", async () => {
    const mock = crearMockSupabase({
      perfil: { data: { rol: "admin", activo: true }, error: null },
      tarifas: [{ data: null, error: null }],
    });
    createClientMock.mockResolvedValue(mock.client);

    const resultado = await actualizarTarifa(INPUT);

    expect(resultado).toEqual({
      ok: false,
      error: "La tarifa ya no existe.",
    });
    expect(mock.updates).toHaveLength(0);
  });
});
