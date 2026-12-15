import { describe, expect, it } from "vitest";
import { resumirErrorCorreo } from "./correo-errores";

describe("resumirErrorCorreo", () => {
  it("resume la restricción del dominio remitente no verificado", () => {
    const original =
      "The raizyforma.com domain is not verified. Please, add and verify your domain on https://resend.com/domains";

    expect(resumirErrorCorreo(original)).toEqual({
      resumen:
        "No se pudo enviar el correo (restricción del dominio remitente).",
      detalle: original,
    });
  });

  it("resume la restricción de correos de prueba de Resend", () => {
    const original =
      "You can only send testing emails to your own email address (admin@raizyforma.com). To send emails to other recipients, please verify a domain at resend.com/domains.";

    expect(resumirErrorCorreo(original).resumen).toBe(
      "No se pudo enviar el correo (restricción del dominio remitente).",
    );
  });

  it("resume errores de API key o autorización", () => {
    expect(resumirErrorCorreo("API key is invalid").resumen).toBe(
      "No se pudo enviar el correo (revisa la configuración de la API key).",
    );
    expect(resumirErrorCorreo("Unauthorized: 401").resumen).toBe(
      "No se pudo enviar el correo (revisa la configuración de la API key).",
    );
  });

  it("resume la configuración faltante del correo", () => {
    const original =
      "El correo no está configurado. Agrega RESEND_API_KEY y EMAIL_FROM en .env.local.";

    expect(resumirErrorCorreo(original)).toEqual({
      resumen:
        "El correo no está configurado. Agrega RESEND_API_KEY y EMAIL_FROM.",
      detalle: original,
    });
  });

  it("resume problemas de red o tiempo de espera", () => {
    expect(resumirErrorCorreo("request timed out").resumen).toBe(
      "No se pudo enviar el correo (sin conexión o tiempo de espera agotado).",
    );
    expect(resumirErrorCorreo("fetch failed").resumen).toBe(
      "No se pudo enviar el correo (sin conexión o tiempo de espera agotado).",
    );
  });

  it("resume direcciones de destino inválidas y límite de intentos", () => {
    expect(resumirErrorCorreo("Invalid `to` field").resumen).toBe(
      "No se pudo enviar el correo (dirección de destino inválida).",
    );
    expect(resumirErrorCorreo("Too many requests (429)").resumen).toBe(
      "No se pudo enviar el correo (demasiados intentos; espera un momento).",
    );
  });

  it("usa resumen genérico cuando el error está vacío o no se reconoce", () => {
    expect(resumirErrorCorreo(null)).toEqual({
      resumen: "No se pudo enviar el correo.",
      detalle: null,
    });
    expect(resumirErrorCorreo("   ")).toEqual({
      resumen: "No se pudo enviar el correo.",
      detalle: null,
    });
    expect(resumirErrorCorreo("Something odd happened")).toEqual({
      resumen: "No se pudo enviar el correo.",
      detalle: "Something odd happened",
    });
  });

  it("no duplica el detalle cuando ya es el resumen", () => {
    expect(resumirErrorCorreo("No se pudo enviar el correo.")).toEqual({
      resumen: "No se pudo enviar el correo.",
      detalle: null,
    });
  });
});
