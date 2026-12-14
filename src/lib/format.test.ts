import { describe, expect, it } from "vitest";
import { obtenerEstatusContractual } from "./format";

describe("obtenerEstatusContractual", () => {
  it("mapea los estatus previos a la investigación a incompleta", () => {
    expect(obtenerEstatusContractual("recibiendo_informacion")).toBe(
      "incompleta",
    );
    expect(obtenerEstatusContractual("en_revision")).toBe("incompleta");
    expect(obtenerEstatusContractual("completo_por_aprobar")).toBe(
      "incompleta",
    );
    expect(obtenerEstatusContractual("listo_para_investigacion")).toBe(
      "incompleta",
    );
  });

  it("mapea investigación, aprobado y observado a los estatus contractuales", () => {
    expect(obtenerEstatusContractual("en_investigacion")).toBe(
      "en_investigacion",
    );
    expect(obtenerEstatusContractual("aprobado")).toBe("aprobada");
    expect(obtenerEstatusContractual("observado")).toBe("rechazada");
  });
});
