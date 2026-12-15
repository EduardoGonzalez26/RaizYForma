export type ResumenErrorCorreo = {
  resumen: string;
  detalle: string | null;
};

const RESUMEN_GENERICO = "No se pudo enviar el correo.";
const RESUMEN_DOMINIO =
  "No se pudo enviar el correo (restricción del dominio remitente).";
const RESUMEN_API_KEY =
  "No se pudo enviar el correo (revisa la configuración de la API key).";

export function resumirErrorCorreo(
  error: string | null | undefined,
): ResumenErrorCorreo {
  const original = typeof error === "string" ? error.trim() : "";

  if (!original) {
    return { resumen: RESUMEN_GENERICO, detalle: null };
  }

  const texto = original.toLowerCase();
  let resumen = RESUMEN_GENERICO;

  if (
    /no está configurado|no esta configurado|resend_api_key|email_from/.test(
      texto,
    )
  ) {
    resumen =
      "El correo no está configurado. Agrega RESEND_API_KEY y EMAIL_FROM.";
  } else if (
    /no tiene correo electrónico|no tiene correo electronico/.test(texto)
  ) {
    resumen = "El actor no tiene correo electrónico.";
  } else if (
    /domain|dominio|not verified|verif|onboarding@resend\.dev|testing emails|restricted|restricci/.test(
      texto,
    )
  ) {
    resumen = RESUMEN_DOMINIO;
  } else if (
    /api key|api_key|unauthorized|invalid.*key|forbidden|\b401\b|\b403\b/.test(
      texto,
    )
  ) {
    resumen = RESUMEN_API_KEY;
  } else if (
    /timeout|timed out|network|fetch failed|failed to fetch|econn|enotfound|socket|tiempo de espera/.test(
      texto,
    )
  ) {
    resumen =
      "No se pudo enviar el correo (sin conexión o tiempo de espera agotado).";
  } else if (/rate limit|too many requests|\b429\b/.test(texto)) {
    resumen =
      "No se pudo enviar el correo (demasiados intentos; espera un momento).";
  } else if (
    /invalid.*(email|to)|not a valid email|dirección de destino inválida/.test(
      texto,
    )
  ) {
    resumen =
      "No se pudo enviar el correo (dirección de destino inválida).";
  }

  return {
    resumen,
    detalle: original === resumen ? null : original,
  };
}
