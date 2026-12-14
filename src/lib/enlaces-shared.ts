export const ENLACE_EXPIRACION_DIAS = 30;

export function construirUrlEnlace(
  token: string,
  baseUrl: string = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
): string {
  return `${baseUrl.replace(/\/+$/, "")}/c/${token}`;
}

export function construirMensajeWhatsApp({
  nombre,
  folio,
  url,
}: {
  nombre: string;
  folio: string;
  url: string;
}): string {
  return `Hola ${nombre}, Raíz y Forma te comparte el enlace para capturar tus datos y documentos del expediente ${folio}:\n${url}`;
}
