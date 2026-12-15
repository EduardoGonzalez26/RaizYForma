import { describe, expect, it } from "vitest";
import {
  claveUbicacionNavegacion,
  debeMostrarLoaderNavegacion,
  type EntradaDecisionLoader,
} from "./navegacion-loader";

const BASE: EntradaDecisionLoader = {
  href: "/panel/expedientes",
  urlActual: { pathname: "/panel/tabulador", search: "" },
  origen: "https://raizyforma.mx",
};

describe("decisión de loader de navegación", () => {
  it("activa en clics primarios simples a rutas internas distintas", () => {
    expect(debeMostrarLoaderNavegacion(BASE)).toBe(true);
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "https://raizyforma.mx/panel/expedientes/nuevo",
        target: "_self",
      }),
    ).toBe(true);
  });

  it("activa cuando cambia solo la query string de la misma ruta", () => {
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "/panel/tabulador?inmueble=comercial",
        urlActual: { pathname: "/panel/tabulador", search: "" },
      }),
    ).toBe(true);
  });

  it("ignora clics modificados, secundarios o cancelados", () => {
    expect(debeMostrarLoaderNavegacion({ ...BASE, metaKey: true })).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, ctrlKey: true })).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, shiftKey: true })).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, altKey: true })).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, button: 1 })).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({ ...BASE, defaultPrevented: true }),
    ).toBe(false);
  });

  it("ignora descargas, nueva pestaña y otros targets", () => {
    expect(debeMostrarLoaderNavegacion({ ...BASE, download: true })).toBe(
      false,
    );
    expect(
      debeMostrarLoaderNavegacion({ ...BASE, target: "_blank" }),
    ).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, target: "_top" })).toBe(
      false,
    );
  });

  it("ignora enlaces externos, protocolos especiales y hash-only", () => {
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "https://ejemplo.com/panel/expedientes",
      }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({ ...BASE, href: "mailto:hola@raizyforma.mx" }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({ ...BASE, href: "tel:+525512345678" }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({ ...BASE, href: "javascript:void(0)" }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "#contenido-panel",
        urlActual: { pathname: "/panel/tabulador", search: "" },
      }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "/panel/tabulador#seccion",
        urlActual: { pathname: "/panel/tabulador", search: "" },
      }),
    ).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, href: "" })).toBe(false);
    expect(debeMostrarLoaderNavegacion({ ...BASE, href: null })).toBe(false);
  });

  it("ignora la ruta actual con el mismo search y detecta cambios de query", () => {
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "/panel/tabulador?q=plus",
        urlActual: { pathname: "/panel/tabulador", search: "?q=plus" },
      }),
    ).toBe(false);
    expect(
      debeMostrarLoaderNavegacion({
        ...BASE,
        href: "/panel/tabulador",
        urlActual: { pathname: "/panel/tabulador", search: "?q=plus" },
      }),
    ).toBe(true);
  });

  it("construye una clave de ubicación estable", () => {
    expect(claveUbicacionNavegacion("/panel/tabulador", "?q=plus")).toBe(
      "/panel/tabulador?q=plus",
    );
    expect(claveUbicacionNavegacion("/panel/tabulador", "")).toBe(
      "/panel/tabulador?",
    );
  });
});
