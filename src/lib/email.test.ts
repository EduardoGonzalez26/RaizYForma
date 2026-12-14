import { describe, expect, it } from "vitest";
import { construirCorreoEnlace, escapeHtml } from "./email";

describe("email", () => {
  it("escapa caracteres HTML", () => {
    expect(escapeHtml("<script>\"&'")).toBe(
      "&lt;script&gt;&quot;&amp;&#39;",
    );
  });

  it("construye el correo del enlace con nombre, folio y URL", () => {
    const correo = construirCorreoEnlace({
      nombre: "Ana <Pérez>",
      folio: "RF-2026-0001",
      url: "https://app.raizyforma.com/c/token?x=1&y=2",
    });

    expect(correo.asunto).toContain("RF-2026-0001");
    expect(correo.html).toContain("Ana &lt;Pérez&gt;");
    expect(correo.html).toContain(
      "https://app.raizyforma.com/c/token?x=1&amp;y=2",
    );
    expect(correo.text).toContain(
      "https://app.raizyforma.com/c/token?x=1&y=2",
    );
    expect(correo.text).toContain("RF-2026-0001");
  });
});
