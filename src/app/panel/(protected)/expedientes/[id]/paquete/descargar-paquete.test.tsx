import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DescargarPaqueteBoton } from "./descargar-paquete";

const EXPEDIENTE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("DescargarPaqueteBoton", () => {
  afterEach(cleanup);

  it("enlaza directamente a la descarga nativa del ZIP", () => {
    render(<DescargarPaqueteBoton expedienteId={EXPEDIENTE_ID} />);

    const enlace = screen.getByRole("link", {
      name: "Descargar paquete ZIP",
    });

    expect(enlace).toHaveAttribute(
      "href",
      `/panel/expedientes/${EXPEDIENTE_ID}/paquete/descargar`,
    );
    expect(enlace).not.toHaveAttribute("download");
  });
});
