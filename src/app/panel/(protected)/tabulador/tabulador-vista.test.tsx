import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  filtrarTabulador,
  normalizarParametrosTabulador,
  type ParametrosTabulador,
  type TarifaTabulador,
} from "@/lib/tabulador";
import { TabuladorVista } from "./tabulador-vista";

const { replaceMock, refreshMock, actualizarTarifaMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  refreshMock: vi.fn(),
  actualizarTarifaMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, refresh: refreshMock }),
}));

vi.mock("./actions", () => ({
  actualizarTarifa: actualizarTarifaMock,
}));

const HAB_BASICA_1: TarifaTabulador = {
  id: "11111111-1111-4111-8111-111111111111",
  tipo_inmueble: "habitacional",
  tipo_poliza: "basica",
  rango_renta_min: 0,
  rango_renta_max: 7000,
  monto_poliza: 3100,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const HAB_PLUS_1: TarifaTabulador = {
  id: "22222222-2222-4222-8222-222222222222",
  tipo_inmueble: "habitacional",
  tipo_poliza: "plus",
  rango_renta_min: 0,
  rango_renta_max: 7000,
  monto_poliza: 5100,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const HAB_BASICA_2: TarifaTabulador = {
  id: "44444444-4444-4444-8444-444444444444",
  tipo_inmueble: "habitacional",
  tipo_poliza: "basica",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 3500,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const HAB_PLUS_2: TarifaTabulador = {
  id: "55555555-5555-4555-8555-555555555555",
  tipo_inmueble: "habitacional",
  tipo_poliza: "plus",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 5500,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const COM_PLUS: TarifaTabulador = {
  id: "33333333-3333-4333-8333-333333333333",
  tipo_inmueble: "comercial",
  tipo_poliza: "plus",
  rango_renta_min: 7000,
  rango_renta_max: 10000,
  monto_poliza: 8000,
  vigente_desde: "2027-01-01",
  vigente_hasta: null,
};

const TARIFAS = [
  HAB_BASICA_1,
  HAB_PLUS_1,
  HAB_BASICA_2,
  HAB_PLUS_2,
  COM_PLUS,
];

function renderizar(overrides?: {
  parametros?: Partial<ParametrosTabulador>;
  tarifas?: TarifaTabulador[];
  esAdmin?: boolean;
}) {
  const parametros = normalizarParametrosTabulador({
    q: overrides?.parametros?.q ?? "",
    inmueble: overrides?.parametros?.inmueble ?? "habitacional",
  });
  const baseTarifas = overrides?.tarifas ?? TARIFAS;
  const filtradas = filtrarTabulador(baseTarifas, parametros);

  return render(
    <TabuladorVista
      parametros={parametros}
      tarifas={filtradas}
      totalTarifas={baseTarifas.length}
      totalFiltradas={filtradas.length}
      esAdmin={overrides?.esAdmin ?? false}
    />,
  );
}

describe("TabuladorVista", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    refreshMock.mockReset();
    actualizarTarifaMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("muestra la comparativa Básica/Plus, vigencia general y nota única sin edición para operador", () => {
    renderizar();

    expect(
      screen.getByRole("heading", { level: 2, name: "Habitacional" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Rango de renta" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Póliza Básica" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Póliza Plus" }),
    ).toBeInTheDocument();

    expect(screen.getAllByText("$0.00–$7,000.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$7,000.01–$10,000.00").length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("$3,100.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$5,100.00").length).toBeGreaterThan(0);
    expect(screen.getByText("Mostrando 4 de 5 tarifas")).toBeInTheDocument();
    expect(screen.getAllByText("Vigencia general:")).toHaveLength(1);
    expect(screen.getAllByText("Desde 01/01/2027")).toHaveLength(1);
    expect(
      screen.getAllByText("Montos en MXN sin IVA · Rangos (mín, máx]"),
    ).toHaveLength(1);
    expect(
      screen.queryAllByRole("button", { name: /Editar Póliza/ }),
    ).toHaveLength(0);
  });

  it("cambia de pestaña y refleja el inmueble en la URL conservando q", () => {
    renderizar({ parametros: { q: "plus" } });

    expect(
      screen.getByRole("button", { name: "Habitacional" }),
    ).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Comercial" }));
    expect(replaceMock).toHaveBeenLastCalledWith(
      "/panel/tabulador?q=plus&inmueble=comercial",
      { scroll: false },
    );

    fireEvent.click(screen.getByRole("button", { name: "Todos" }));
    expect(replaceMock).toHaveBeenLastCalledWith(
      "/panel/tabulador?q=plus&inmueble=todos",
      { scroll: false },
    );

    fireEvent.click(screen.getByRole("button", { name: "Habitacional" }));
    expect(replaceMock).toHaveBeenLastCalledWith("/panel/tabulador?q=plus", {
      scroll: false,
    });
  });

  it("aplica búsqueda de texto con debounce de 300 ms y limpia con el botón ×", () => {
    vi.useFakeTimers();
    renderizar();

    const input = screen.getByLabelText("Simulador o búsqueda");
    fireEvent.change(input, { target: { value: "comercial plus" } });
    expect(replaceMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/tabulador?q=comercial+plus",
      { scroll: false },
    );
  });

  it("el botón × limpia el texto y la URL q", () => {
    renderizar({ parametros: { q: "plus" } });

    expect(screen.getByLabelText("Simulador o búsqueda")).toHaveValue("plus");
    fireEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));

    expect(replaceMock).toHaveBeenCalledWith("/panel/tabulador", {
      scroll: false,
    });
    expect(screen.getByLabelText("Simulador o búsqueda")).toHaveValue("");
  });

  it("con renta numérica muestra resumen, referencia de IVA y resalta la fila sin ocultar tarifas", () => {
    renderizar({ parametros: { q: "8500" } });

    expect(
      screen.getByText(
        /Renta \$8,500\.00 → Básica: \$3,500\.00 · Plus: \$5,500\.00 \(sin IVA\)/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Total con IVA 16% \(referencia\): Básica: \$4,060\.00 · Plus: \$6,380\.00/,
      ),
    ).toBeInTheDocument();

    expect(screen.getAllByText("$0.00–$7,000.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$7,000.01–$10,000.00").length).toBeGreaterThan(
      0,
    );

    const resaltadas = document.querySelectorAll('[data-highlighted="true"]');
    expect(resaltadas.length).toBeGreaterThanOrEqual(2);
    resaltadas.forEach((fila) => {
      expect(fila).toHaveTextContent(/Coincide|Renta consultada/);
    });
  });

  it("indica cuando falta una póliza y avisa si la renta no tiene tarifa vigente", () => {
    const { rerender } = render(
      <TabuladorVista
        parametros={{ q: "5000", inmueble: "todos" }}
        tarifas={filtrarTabulador([HAB_BASICA_1, COM_PLUS], {
          q: "5000",
          inmueble: "todos",
        })}
        totalTarifas={2}
        totalFiltradas={2}
        esAdmin={false}
      />,
    );

    expect(
      screen.getByText(
        /Renta \$5,000\.00 → Básica: \$3,100\.00 · Plus: sin tarifa \(sin IVA\)/,
      ),
    ).toBeInTheDocument();

    rerender(
      <TabuladorVista
        parametros={{ q: "60000", inmueble: "todos" }}
        tarifas={TARIFAS}
        totalTarifas={TARIFAS.length}
        totalFiltradas={TARIFAS.length}
        esAdmin={false}
      />,
    );

    expect(
      screen.getByText(
        "No hay una tarifa vigente para ese monto de renta.",
      ),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('[data-highlighted="true"]')).toHaveLength(
      0,
    );
  });

  it("muestra fallback por póliza cuando los rangos de Básica y Plus difieren", () => {
    renderizar({
      tarifas: [HAB_BASICA_1, HAB_PLUS_2],
      parametros: { inmueble: "habitacional" },
    });

    expect(
      screen.getByRole("heading", { level: 3, name: "Póliza Básica" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Póliza Plus" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("columnheader", { name: "Póliza Básica" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText("$3,100.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$5,500.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Vigencia general:")).toHaveLength(1);
  });

  it("muestra la vigencia por celda solo cuando difiere de la vigencia general", () => {
    renderizar({
      tarifas: [
        HAB_BASICA_1,
        {
          ...HAB_PLUS_1,
          vigente_desde: "2027-01-01",
          vigente_hasta: "2027-12-31",
        },
      ],
      parametros: { inmueble: "habitacional" },
    });

    expect(screen.getAllByText("Desde 01/01/2027")).toHaveLength(1);
    expect(
      screen.getAllByText(/Vig\. 01\/01\/2027 – 31\/12\/2027/).length,
    ).toBeGreaterThan(0);
  });

  it("muestra estado sin resultados y limpia búsqueda y filtros", () => {
    renderizar({
      parametros: { q: "inexistente", inmueble: "comercial" },
    });

    expect(screen.getByText("Sin resultados")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Limpiar búsqueda y filtros" }),
    );

    expect(replaceMock).toHaveBeenCalledWith("/panel/tabulador", {
      scroll: false,
    });
  });

  it("muestra estado vacío real cuando no hay tarifas registradas", () => {
    renderizar({ tarifas: [] });

    expect(
      screen.getByText("No hay tarifas registradas en el tabulador."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument();
  });

  it("permite a un admin editar una tarifa en diálogo y refresca con confirmación", async () => {
    actualizarTarifaMock.mockResolvedValue({ ok: true });
    renderizar({ esAdmin: true });

    const botonesEditar = screen.getAllByRole("button", {
      name: "Editar Póliza Básica · $0.00–$7,000.00 · Habitacional",
    });
    expect(botonesEditar.length).toBeGreaterThan(0);
    fireEvent.click(botonesEditar[0]);

    const dialogo = screen.getByRole("dialog");
    expect(dialogo).toHaveAttribute("aria-modal", "true");
    expect(
      screen.getByRole("heading", {
        name: "Editar Póliza Básica · $0.00–$7,000.00 · Habitacional",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "El cambio aplica a nuevos expedientes o al recalcular estatus/montos.",
      ),
    ).toBeInTheDocument();

    const monto = screen.getByLabelText("Monto de póliza (sin IVA)");
    fireEvent.change(monto, { target: { value: "3,900.50" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => {
      expect(actualizarTarifaMock).toHaveBeenCalledWith({
        id: HAB_BASICA_1.id,
        rango_renta_min: 0,
        rango_renta_max: 7000,
        monto_poliza: 3900.5,
        vigente_desde: "2027-01-01",
        vigente_hasta: null,
      });
    });

    expect(await screen.findByText("Tarifa actualizada.")).toBeInTheDocument();
    expect(refreshMock).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.queryAllByLabelText("Monto de póliza (sin IVA)"),
    ).toHaveLength(0);
  });

  it("valida el rango en cliente antes de llamar al servidor y enfoca el error", async () => {
    renderizar({ esAdmin: true });

    fireEvent.click(
      screen.getAllByRole("button", { name: /Editar Póliza Básica/ })[0],
    );

    const rangoMax = screen.getByLabelText("Rango máximo (MXN)");
    fireEvent.change(rangoMax, { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("El rango máximo debe ser mayor al rango mínimo.");
    expect(actualizarTarifaMock).not.toHaveBeenCalled();
    expect(rangoMax).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("muestra el error del servidor y conserva el diálogo abierto", async () => {
    actualizarTarifaMock.mockResolvedValue({
      ok: false,
      error: "El rango se traslapa con otra tarifa.",
    });
    renderizar({ esAdmin: true });

    fireEvent.click(
      screen.getAllByRole("button", { name: /Editar Póliza Básica/ })[0],
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText("El rango se traslapa con otra tarifa."),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Monto de póliza (sin IVA)"),
    ).toBeInTheDocument();
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("cierra el diálogo con Escape o clic fuera y devuelve el foco al botón que lo abrió", async () => {
    renderizar({ esAdmin: true });

    const boton = screen.getAllByRole("button", {
      name: /Editar Póliza Básica/,
    })[0];
    boton.focus();
    fireEvent.click(boton);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(boton).toHaveFocus();
    });

    fireEvent.click(boton);
    const dialogo = screen.getByRole("dialog");
    fireEvent.click(dialogo.parentElement as HTMLElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
