import { Resend } from "resend";

export type ResultadoEnvioCorreo =
  | { ok: true; providerMessageId: string | null }
  | { ok: false; error: string };

export function correoConfigurado(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function construirCorreoEnlace({
  nombre,
  folio,
  url,
}: {
  nombre: string;
  folio: string;
  url: string;
}) {
  const nombreSeguro = escapeHtml(nombre);
  const folioSeguro = escapeHtml(folio);
  const urlSeguro = escapeHtml(url);
  const asunto = `Raíz y Forma — Captura de datos del expediente ${folio}`;

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937; line-height: 1.5;">
    <p style="font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: #6b7280; margin: 0 0 8px;">Raíz y Forma</p>
    <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 16px;">Hola, ${nombreSeguro}</h1>
    <p style="margin: 0 0 16px;">Raíz y Forma te comparte el enlace para capturar tus datos y documentos del expediente <strong>${folioSeguro}</strong>.</p>
    <p style="margin: 24px 0;">
      <a href="${urlSeguro}" style="display: inline-block; background: #111827; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">Capturar mis datos</a>
    </p>
    <p style="font-size: 13px; color: #6b7280; margin: 0 0 12px;">También puedes copiar este enlace en tu navegador:<br><span style="word-break: break-all; color: #1f2937;">${urlSeguro}</span></p>
    <p style="font-size: 13px; color: #6b7280; margin: 0 0 12px;">El enlace es personal, vence en 30 días y no debe compartirse con nadie más.</p>
    <p style="font-size: 12px; color: #9ca3af; margin: 24px 0 0;">Si no esperabas este correo, puedes ignorarlo.</p>
  </div>`.trim();

  const text = [
    `Hola ${nombre},`,
    "",
    `Raíz y Forma te comparte el enlace para capturar tus datos y documentos del expediente ${folio}:`,
    url,
    "",
    "El enlace es personal, vence en 30 días y no debe compartirse con nadie más.",
    "Si no esperabas este correo, puedes ignorarlo.",
  ].join("\n");

  return { asunto, html, text };
}

export async function enviarCorreoEnlace({
  to,
  nombre,
  folio,
  url,
}: {
  to: string;
  nombre: string;
  folio: string;
  url: string;
}): Promise<ResultadoEnvioCorreo> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    return {
      ok: false,
      error: "El correo no está configurado (falta RESEND_API_KEY).",
    };
  }

  const destinatario = to.trim();

  if (!destinatario) {
    return { ok: false, error: "El actor no tiene correo electrónico." };
  }

  const from =
    process.env.EMAIL_FROM?.trim() || "Raíz y Forma <onboarding@resend.dev>";

  try {
    const resend = new Resend(apiKey);
    const { asunto, html, text } = construirCorreoEnlace({
      nombre,
      folio,
      url,
    });

    const { data, error } = await resend.emails.send({
      from,
      to: destinatario,
      subject: asunto,
      html,
      text,
    });

    if (error) {
      return { ok: false, error: error.message || "Resend rechazó el envío." };
    }

    return { ok: true, providerMessageId: data?.id ?? null };
  } catch (error) {
    console.error("Error al enviar correo con Resend:", error);
    return {
      ok: false,
      error: "No se pudo enviar el correo. Intenta de nuevo.",
    };
  }
}
