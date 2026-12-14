import { enviarCorreoEnlace } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";

export type ResultadoNotificacionCorreo = {
  enviado: boolean;
  error: string | null;
};

export async function enviarYRegistrarEnlaceCorreo({
  enlaceId,
  actorId,
  correo,
  nombre,
  folio,
  url,
}: {
  enlaceId: string;
  actorId: string;
  correo: string | null | undefined;
  nombre: string;
  folio: string;
  url: string;
}): Promise<ResultadoNotificacionCorreo> {
  const supabase = createAdminClient();
  const ahora = new Date().toISOString();
  const destino = (correo ?? "").trim();

  const resultado = destino
    ? await enviarCorreoEnlace({ to: destino, nombre, folio, url })
    : { ok: false as const, error: "El actor no tiene correo electrónico." };

  const estado = resultado.ok ? "enviada" : "fallida";
  const error = resultado.ok ? null : resultado.error;

  await supabase.from("notificaciones").insert({
    actor_id: actorId,
    canal: "correo",
    destinatario: destino || "(sin correo)",
    plantilla: "enlace_captura",
    estado,
    provider_message_id: resultado.ok ? resultado.providerMessageId : null,
    sent_at: resultado.ok ? ahora : null,
    error,
  });

  if (resultado.ok) {
    await supabase
      .from("enlaces_captura")
      .update({ canal: "correo", sent_at: ahora })
      .eq("id", enlaceId);
  }

  return { enviado: resultado.ok, error };
}
