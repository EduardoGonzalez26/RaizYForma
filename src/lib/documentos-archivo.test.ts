import { describe, expect, it } from "vitest";
import { detectarTipoArchivo } from "./documentos-archivo";

const bytes = (...values: number[]) => new Uint8Array(values);

describe("detectarTipoArchivo", () => {
  it("detecta PDF", () => {
    const data = new TextEncoder().encode("%PDF-1.7\n");
    expect(detectarTipoArchivo(data)).toEqual({
      mime: "application/pdf",
      extension: "pdf",
    });
  });

  it("detecta JPEG", () => {
    expect(detectarTipoArchivo(bytes(0xff, 0xd8, 0xff, 0xe0))).toEqual({
      mime: "image/jpeg",
      extension: "jpg",
    });
  });

  it("detecta PNG", () => {
    expect(
      detectarTipoArchivo(
        bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00),
      ),
    ).toEqual({ mime: "image/png", extension: "png" });
  });

  it("detecta WEBP", () => {
    expect(
      detectarTipoArchivo(
        bytes(0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50),
      ),
    ).toEqual({ mime: "image/webp", extension: "webp" });
  });

  it("rechaza contenido que no es PDF ni imagen permitida", () => {
    const data = new TextEncoder().encode("hola mundo");
    expect(detectarTipoArchivo(data)).toBeNull();
  });
});
