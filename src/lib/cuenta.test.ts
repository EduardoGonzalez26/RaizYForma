import { describe, expect, it } from "vitest";
import { formatearClabe, limpiarClabe } from "./cuenta";

describe("cuenta", () => {
  it("deja solo dígitos y máximo 18", () => {
    expect(limpiarClabe("0123-4567-8901-2345-67")).toBe(
      "012345678901234567",
    );
    expect(limpiarClabe("01234567890123456789")).toBe("012345678901234567");
  });

  it("agrupa la CLABE de 4 en 4", () => {
    expect(formatearClabe("012345678901234567")).toBe(
      "0123 4567 8901 2345 67",
    );
  });
});
