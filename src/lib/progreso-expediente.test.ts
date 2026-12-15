import { describe, expect, it } from "vitest";
import {
  FASES_EXPEDIENTE,
  MENSAJES_POR_ESTATUS,
  mensajePorEstatus,
  obtenerProgresoEstatus,
} from "./progreso-expediente";

describe("FASES_EXPEDIENTE", () => {
  it("define las 6 fases lineales reales con numeración 01–06", () => {
    expect(FASES_EXPEDIENTE.map((fase) => fase.estatus)).toEqual([
      "recibiendo_informacion",
      "en_revision",
      "completo_por_aprobar",
      "listo_para_investigacion",
      "en_investigacion",
      "aprobado",
    ]);
    expect(FASES_EXPEDIENTE.map((fase) => fase.numero)).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
    ]);
  });
});

describe("obtenerProgresoEstatus", () => {
  it("marca la primera fase como activa en recibiendo_informacion", () => {
    const progreso = obtenerProgresoEstatus("recibiendo_informacion");

    expect(progreso.faseActiva).toBe(0);
    expect(progreso.esExcepcion).toBe(false);
    expect(progreso.fases.map((fase) => fase.estado)).toEqual([
      "activa",
      "pendiente",
      "pendiente",
      "pendiente",
      "pendiente",
      "pendiente",
    ]);
    expect(progreso.tramos).toEqual([
      "pendiente",
      "pendiente",
      "pendiente",
      "pendiente",
      "pendiente",
    ]);
    expect(progreso.mensaje).toBe(MENSAJES_POR_ESTATUS.recibiendo_informacion);
  });

  it("completa las fases anteriores y activa la siguiente", () => {
    const progreso = obtenerProgresoEstatus("en_investigacion");

    expect(progreso.faseActiva).toBe(4);
    expect(progreso.fases.map((fase) => fase.estado)).toEqual([
      "completada",
      "completada",
      "completada",
      "completada",
      "activa",
      "pendiente",
    ]);
    expect(progreso.tramos).toEqual([
      "completado",
      "completado",
      "completado",
      "completado",
      "pendiente",
    ]);
  });

  it("muestra la fase final como activa en aprobado con todos los tramos completados", () => {
    const progreso = obtenerProgresoEstatus("aprobado");

    expect(progreso.faseActiva).toBe(5);
    expect(progreso.esExcepcion).toBe(false);
    expect(progreso.fases[5]).toMatchObject({
      label: "Aprobado",
      estado: "activa",
    });
    expect(progreso.tramos).toEqual([
      "completado",
      "completado",
      "completado",
      "completado",
      "completado",
    ]);
  });

  it("presenta observado como excepción en el nodo final sin mostrarlo como aprobado", () => {
    const progreso = obtenerProgresoEstatus("observado");

    expect(progreso.esExcepcion).toBe(true);
    expect(progreso.faseActiva).toBe(5);
    expect(progreso.fases.slice(0, 5).map((fase) => fase.estado)).toEqual([
      "completada",
      "completada",
      "completada",
      "completada",
      "completada",
    ]);
    expect(progreso.fases[5]).toMatchObject({
      numero: "06",
      label: "Observado",
      estado: "excepcion",
    });
    expect(progreso.fases.some((fase) => fase.label === "Aprobado")).toBe(false);
    expect(progreso.tramos).toEqual([
      "completado",
      "completado",
      "completado",
      "completado",
      "excepcion",
    ]);
    expect(progreso.mensaje).toBe(MENSAJES_POR_ESTATUS.observado);
  });

  it("vuelve al nodo 02 activo cuando se reabre a en_revision", () => {
    const progreso = obtenerProgresoEstatus("en_revision");

    expect(progreso.esExcepcion).toBe(false);
    expect(progreso.faseActiva).toBe(1);
    expect(progreso.fases[0]?.estado).toBe("completada");
    expect(progreso.fases[1]?.estado).toBe("activa");
    expect(progreso.fases[2]?.estado).toBe("pendiente");
    expect(progreso.tramos[0]).toBe("completado");
    expect(progreso.tramos[1]).toBe("pendiente");
  });

  it("tolera estatus desconocidos sin romper el stepper", () => {
    const progreso = obtenerProgresoEstatus("desconocido");

    expect(progreso.faseActiva).toBe(0);
    expect(progreso.esExcepcion).toBe(false);
    expect(progreso.fases[0]?.estado).toBe("activa");
    expect(progreso.mensaje).toBe("");
  });
});

describe("mensajePorEstatus", () => {
  it("devuelve mensaje real para los 7 estatus internos", () => {
    const estatus = [
      "recibiendo_informacion",
      "en_revision",
      "completo_por_aprobar",
      "listo_para_investigacion",
      "en_investigacion",
      "observado",
      "aprobado",
    ];

    for (const valor of estatus) {
      expect(mensajePorEstatus(valor).length).toBeGreaterThan(0);
      expect(MENSAJES_POR_ESTATUS[valor]).toBe(mensajePorEstatus(valor));
    }
  });
});
