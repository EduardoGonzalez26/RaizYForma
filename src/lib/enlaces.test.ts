import { describe, expect, it } from "vitest";
import {
  construirMensajeWhatsApp,
  construirUrlEnlace,
  ENLACE_EXPIRACION_DIAS,
  generarTokenEnlace,
  hashToken,
} from "./enlaces";

describe("enlaces", () => {
  it("hashToken genera SHA-256 en hexadecimal", () => {
    expect(hashToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("genera token URL-safe, hash de 64 caracteres y expiración de 30 días", () => {
    const now = new Date("2026-12-14T12:00:00.000Z");
    const result = generarTokenEnlace(now);

    expect(result.token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(result.token.length).toBeGreaterThan(30);
    expect(result.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(result.tokenHash).toBe(hashToken(result.token));
    expect(new Date(result.expiraAt).getTime() - now.getTime()).toBe(
      ENLACE_EXPIRACION_DIAS * 24 * 60 * 60 * 1000,
    );
  });

  it("construye la URL sin doble slash", () => {
    expect(construirUrlEnlace("abc", "https://app.raizyforma.com/")).toBe(
      "https://app.raizyforma.com/c/abc",
    );
  });

  it("construye el mensaje de WhatsApp con nombre, folio y URL", () => {
    const mensaje = construirMensajeWhatsApp({
      nombre: "Ana",
      folio: "RF-2026-0001",
      url: "https://app.raizyforma.com/c/abc",
    });

    expect(mensaje).toContain("Ana");
    expect(mensaje).toContain("RF-2026-0001");
    expect(mensaje).toContain("https://app.raizyforma.com/c/abc");
  });
});
