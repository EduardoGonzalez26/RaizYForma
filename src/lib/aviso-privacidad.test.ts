import { describe, expect, it } from "vitest";
import {
  AVISO_PRIVACIDAD_PARRAFOS,
  AVISO_PRIVACIDAD_RESUMEN,
  AVISO_PRIVACIDAD_VERSION,
  parsearAvisoPrivacidad,
} from "./aviso-privacidad";

describe("parsearAvisoPrivacidad", () => {
  it("separa título y contenido de las cláusulas sin alterar el texto legal", () => {
    const parrafos = parsearAvisoPrivacidad();

    expect(parrafos).toHaveLength(AVISO_PRIVACIDAD_PARRAFOS.length);
    expect(parrafos.map((parrafo) => parrafo.titulo)).toEqual([
      null,
      "Datos que recabamos",
      "Finalidades",
      "Transferencias",
      "Derechos ARCO",
      "Seguridad y conservación",
      null,
      null,
    ]);

    for (const [index, parrafo] of parrafos.entries()) {
      expect(parrafo.texto).toBe(AVISO_PRIVACIDAD_PARRAFOS[index]);

      if (parrafo.titulo) {
        expect(`${parrafo.titulo}: ${parrafo.contenido}`).toBe(parrafo.texto);
      } else {
        expect(parrafo.contenido).toBe(parrafo.texto);
      }
    }
  });

  it("solo divide en el primer ':' y respeta párrafos sin formato de cláusula", () => {
    const parrafos = parsearAvisoPrivacidad([
      "Nota: incluye: dos puntos internos.",
      "Texto sin encabezado.",
      "Encabezado demasiado largo para ser una cláusula del aviso: contenido.",
    ]);

    expect(parrafos[0]).toEqual({
      texto: "Nota: incluye: dos puntos internos.",
      titulo: "Nota",
      contenido: "incluye: dos puntos internos.",
    });
    expect(parrafos[1]).toEqual({
      texto: "Texto sin encabezado.",
      titulo: null,
      contenido: "Texto sin encabezado.",
    });
    expect(parrafos[2]).toMatchObject({ titulo: null });
  });
});

describe("resumen y versión del aviso", () => {
  it("expone tres puntos de resumen derivados del aviso", () => {
    expect(AVISO_PRIVACIDAD_RESUMEN).toHaveLength(3);
    expect(AVISO_PRIVACIDAD_RESUMEN.map((punto) => punto.titulo)).toEqual([
      "Qué pedimos",
      "Para qué se usa",
      "Protección de datos",
    ]);
  });

  it("mantiene la versión exigida por backend", () => {
    expect(AVISO_PRIVACIDAD_VERSION).toBe("v0.1-preliminar-2026-12");
  });
});
