import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DescargarPaqueteBoton } from "./descargar-paquete";

const EXPEDIENTE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("DescargarPaqueteBoton", () => {
  const fetchMock = vi.fn();
  const createObjectURLMock = vi.fn(() => "blob:paquete");
  const revokeObjectURLMock = vi.fn();
  let clickMock: ReturnType<typeof vi.spyOn>;
  let downloadCapturado = "";

  beforeEach(() => {
    fetchMock.mockReset();
    createObjectURLMock.mockClear();
    revokeObjectURLMock.mockClear();
    downloadCapturado = "";
    vi.stubGlobal("fetch", fetchMock);
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURLMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURLMock,
    });
    clickMock = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function mockClick(this: HTMLAnchorElement) {
        downloadCapturado = this.download;
      });
  });

  afterEach(() => {
    cleanup();
    clickMock.mockRestore();
    vi.unstubAllGlobals();
  });

  it("muestra estado de carga real y descarga el ZIP al completar", async () => {
    let resolver: (respuesta: Response) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolver = resolve;
      }),
    );

    render(
      <DescargarPaqueteBoton expedienteId={EXPEDIENTE_ID} folio="RF-2026-0024" />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Descargar paquete ZIP" }),
    );

    expect(
      screen.getByRole("button", { name: "Generando paquete ZIP..." }),
    ).toBeDisabled();

    resolver({
      ok: true,
      status: 200,
      blob: async () => new Blob(["zip"]),
    } as unknown as Response);

    await waitFor(() => {
      expect(createObjectURLMock).toHaveBeenCalled();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      `/panel/expedientes/${EXPEDIENTE_ID}/paquete/descargar`,
      { method: "GET", cache: "no-store" },
    );
    expect(clickMock).toHaveBeenCalled();
    expect(downloadCapturado).toBe("paquete-RF-2026-0024.zip");
    expect(
      await screen.findByRole("button", { name: "Descargar paquete ZIP" }),
    ).toBeEnabled();
  });

  it("muestra el error del servidor si falla la generación", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: "No se pudo generar el paquete." }),
    });

    render(
      <DescargarPaqueteBoton expedienteId={EXPEDIENTE_ID} folio="RF-2026-0024" />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Descargar paquete ZIP" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo generar el paquete.",
    );
    expect(createObjectURLMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Descargar paquete ZIP" }),
    ).toBeEnabled();
  });

  it("maneja errores de red con un mensaje claro", async () => {
    fetchMock.mockRejectedValue(new Error("sin red"));

    render(
      <DescargarPaqueteBoton expedienteId={EXPEDIENTE_ID} folio="RF-2026-0024" />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Descargar paquete ZIP" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo generar el paquete. Revisa tu conexión e intenta de nuevo.",
    );
  });
});
