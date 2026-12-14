import { describe, expect, it } from "vitest";
import { formatearMoneda, limpiarMoneda, normalizarMoneda } from "./moneda";

describe("moneda", () => {
  it("normaliza texto con símbolo y comas", () => {
    expect(normalizarMoneda("$10,000.50")).toBe("10000.50");
    expect(normalizarMoneda("$ 001500")).toBe("1500");
    expect(normalizarMoneda("")).toBe("");
  });

  it("formatea con separadores de miles", () => {
    expect(formatearMoneda("10000")).toBe("$10,000");
    expect(formatearMoneda("10000.5")).toBe("$10,000.5");
    expect(formatearMoneda("1000000")).toBe("$1,000,000");
    expect(formatearMoneda("")).toBe("");
  });

  it("limpia para guardar sin símbolo ni comas", () => {
    expect(limpiarMoneda("$10,000.")).toBe("10000");
    expect(limpiarMoneda("$10,000.50")).toBe("10000.50");
  });
});
