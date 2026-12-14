import { describe, expect, it } from "vitest";
import { calcularDuracion, fechaHoyCdmx } from "./fecha";

describe("fecha", () => {
  it("calcula años y meses", () => {
    expect(calcularDuracion("2024-01-15", "2026-04-15")).toBe(
      "2 años 3 meses",
    );
    expect(calcularDuracion("2024-01-15", "2025-02-14")).toBe("1 año");
    expect(calcularDuracion("2025-03-10", "2025-04-09")).toBe("30 días");
  });

  it("calcula días cuando es menos de un mes", () => {
    expect(calcularDuracion("2026-01-01", "2026-01-01")).toBe(
      "Menos de 1 día",
    );
    expect(calcularDuracion("2026-01-01", "2026-01-11")).toBe("10 días");
  });

  it("devuelve vacío con fechas inválidas o invertidas", () => {
    expect(calcularDuracion("2026-05-01", "2026-04-01")).toBe("");
    expect(calcularDuracion("2026-13-01", "2026-14-01")).toBe("");
    expect(calcularDuracion("", "2026-01-01")).toBe("");
  });

  it("obtiene la fecha de hoy en CDMX", () => {
    expect(fechaHoyCdmx(new Date("2026-12-15T02:00:00.000Z"))).toBe(
      "2026-12-14",
    );
    expect(fechaHoyCdmx(new Date("2026-12-15T07:00:00.000Z"))).toBe(
      "2026-12-15",
    );
  });
});
