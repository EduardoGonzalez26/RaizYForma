import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ConteosKpi, ExpedienteVista } from "@/lib/expedientes-listado";
import { ExpedientesVista } from "./expedientes-vista";

const { replaceMock } = vi.hoisted(() => ({ replaceMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const FILA: ExpedienteVista = {
  id: "11111111-1111-4111-8111-111111111111",
  folio: "RF-2026-0001",
  tipo_inmueble: "habitacional",
  tipo_poliza: "plus",
  estatus: "aprobado",
  monto_renta: 20000,
  monto_poliza: 6200,
  created_at: "2026-12-01T10:00:00Z",
  asesor: { nombre: "Asesor" },
  actores: null,
  clienteNombre: "Inquilino Ejemplo",
  clienteSecundario: "Av. Reforma 123",
};

const CONTEOS: ConteosKpi = {
  total: 1,
  incompleta: 0,
  en_investigacion: 0,
  aprobada: 1,
  rechazada: 0,
};

function renderizar(
  parametros: Partial<{
    q: string;
    estatus: "incompleta" | "en_investigacion" | "aprobada" | "rechazada" | null;
    orden: "creado" | "folio" | "renta";
    dir: "asc" | "desc";
    pagina: number;
  }> = {},
) {
  return render(
    <ExpedientesVista
      parametros={{
        q: "",
        estatus: null,
        orden: "creado",
        dir: "desc",
        pagina: 1,
        ...parametros,
      }}
      filas={[FILA]}
      conteos={CONTEOS}
      total={1}
      totalPaginas={1}
      tamanoPagina={10}
    />,
  );
}

describe("ExpedientesVista", () => {
  beforeEach(() => {
    replaceMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("muestra cliente, badges y enlace Ver por fila", () => {
    renderizar();

    expect(screen.getAllByText("Inquilino Ejemplo").length).toBeGreaterThan(0);
    const badges = screen.getAllByTestId("estatus-contractual");
    expect(badges.length).toBeGreaterThan(0);
    expect(badges[0]).toHaveTextContent("Aprobada");
    expect(screen.getAllByTestId("estatus-interno")[0]).toHaveTextContent(
      "Aprobado",
    );

    const enlaces = screen.getAllByRole("link", {
      name: "Ver expediente RF-2026-0001",
    });
    expect(enlaces.length).toBeGreaterThan(0);
    expect(enlaces[0]).toHaveAttribute(
      "href",
      `/panel/expedientes/${FILA.id}`,
    );
  });

  it("aplica filtro de estatus desde KPI preservando búsqueda y orden", () => {
    renderizar({
      q: "Juan",
      estatus: "aprobada",
      orden: "folio",
      dir: "asc",
      pagina: 3,
    });

    fireEvent.click(screen.getByRole("button", { name: /Total/ }));

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/expedientes?q=Juan&orden=folio",
      { scroll: false },
    );
  });

  it("ordena al hacer clic en encabezado y resetea página", () => {
    renderizar({ orden: "creado", dir: "desc", pagina: 2 });

    fireEvent.click(screen.getByRole("button", { name: "Ordenar por folio" }));

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/expedientes?orden=folio",
      { scroll: false },
    );
  });

  it("aplica búsqueda con debounce de 300 ms", () => {
    vi.useFakeTimers();
    renderizar();

    const input = screen.getByLabelText("Buscar");
    fireEvent.change(input, { target: { value: "Juan" } });
    expect(replaceMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/expedientes?q=Juan",
      { scroll: false },
    );
  });

  it("aplica búsqueda inmediata con Enter", () => {
    renderizar();

    const input = screen.getByLabelText("Buscar");
    fireEvent.change(input, { target: { value: "RF-2026" } });
    fireEvent.submit(
      screen.getByRole("search", { name: "Buscar y filtrar expedientes" }),
    );

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/expedientes?q=RF-2026",
      { scroll: false },
    );
  });

  it("cambia el estatus contractual al seleccionar una opción", () => {
    renderizar();

    fireEvent.change(screen.getByLabelText("Estatus contractual"), {
      target: { value: "rechazada" },
    });

    expect(replaceMock).toHaveBeenCalledWith(
      "/panel/expedientes?estatus=rechazada",
      { scroll: false },
    );
  });

  it("muestra vacío real con CTA cuando no hay expedientes", () => {
    render(
      <ExpedientesVista
        parametros={{
          q: "",
          estatus: null,
          orden: "creado",
          dir: "desc",
          pagina: 1,
        }}
        filas={[]}
        conteos={{
          total: 0,
          incompleta: 0,
          en_investigacion: 0,
          aprobada: 0,
          rechazada: 0,
        }}
        total={0}
        totalPaginas={1}
        tamanoPagina={10}
      />,
    );

    expect(screen.getByText("Aún no hay expedientes")).toBeInTheDocument();
    expect(
      screen.getAllByText("Mostrando 0 de 0 expedientes").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /Nuevo expediente/ }),
    ).toHaveAttribute("href", "/panel/expedientes/nuevo");
  });
});
