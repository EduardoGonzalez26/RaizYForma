"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  buscarTraslape,
  formatearRangoTarifa,
  formatearVigenciaTarifa,
  mapearErrorTabulador,
  normalizarTarifa,
  validarCambiosTarifa,
  type TarifaTabulador,
} from "@/lib/tabulador";
import type { ActualizarTarifaInput, ActualizarTarifaResult } from "./types";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const SELECT_TARIFA =
  "id, tipo_inmueble, tipo_poliza, rango_renta_min, rango_renta_max, monto_poliza, vigente_desde, vigente_hasta" as const;

export async function actualizarTarifa(
  input: ActualizarTarifaInput,
): Promise<ActualizarTarifaResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Tu sesión expiró. Vuelve a iniciar sesión." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("rol, activo")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      "Error al consultar perfil para tabulador:",
      profileError.code,
      profileError.message,
    );
    return { ok: false, error: "No se pudo validar tu cuenta." };
  }

  if (!profile?.activo) {
    return { ok: false, error: "Tu cuenta no está activa." };
  }

  if (profile.rol !== "admin") {
    return {
      ok: false,
      error: "Solo un administrador puede editar el tabulador.",
    };
  }

  if (!input || typeof input !== "object") {
    return { ok: false, error: "Datos inválidos." };
  }

  const id = typeof input.id === "string" ? input.id : "";
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Tarifa inválida." };
  }

  const validacion = validarCambiosTarifa({
    rango_renta_min: input.rango_renta_min,
    rango_renta_max: input.rango_renta_max,
    monto_poliza: input.monto_poliza,
    vigente_desde: input.vigente_desde,
    vigente_hasta: input.vigente_hasta,
  });

  if (!validacion.ok) {
    return { ok: false, error: validacion.error };
  }

  const { cambios } = validacion;

  const { data: filaActual, error: actualError } = await supabase
    .from("tabulador_poliza")
    .select(SELECT_TARIFA)
    .eq("id", id)
    .maybeSingle();

  if (actualError) {
    console.error(
      "Error al consultar tarifa:",
      actualError.code,
      actualError.message,
    );
    return { ok: false, error: "No se pudo consultar la tarifa." };
  }

  const tarifaActual = filaActual ? normalizarTarifa(filaActual) : null;
  if (!tarifaActual) {
    return { ok: false, error: "La tarifa ya no existe." };
  }

  const { data: filasHermanas, error: hermanasError } = await supabase
    .from("tabulador_poliza")
    .select(SELECT_TARIFA)
    .eq("tipo_inmueble", tarifaActual.tipo_inmueble)
    .eq("tipo_poliza", tarifaActual.tipo_poliza)
    .neq("id", id);

  if (hermanasError) {
    console.error(
      "Error al consultar tarifas relacionadas:",
      hermanasError.code,
      hermanasError.message,
    );
    return { ok: false, error: "No se pudo validar el rango de la tarifa." };
  }

  const hermanas = (filasHermanas ?? [])
    .map((fila) => normalizarTarifa(fila))
    .filter((fila): fila is TarifaTabulador => fila !== null);

  const conflicto = buscarTraslape(hermanas, {
    id,
    tipo_inmueble: tarifaActual.tipo_inmueble,
    tipo_poliza: tarifaActual.tipo_poliza,
    ...cambios,
  });

  if (conflicto) {
    return {
      ok: false,
      error: `El rango se traslapa con ${formatearRangoTarifa(
        conflicto.rango_renta_min,
        conflicto.rango_renta_max,
      )} (${formatearVigenciaTarifa(
        conflicto.vigente_desde,
        conflicto.vigente_hasta,
      )}). Ajusta los límites o la vigencia.`,
    };
  }

  const { data: actualizada, error: updateError } = await supabase
    .from("tabulador_poliza")
    .update(cambios)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error(
      "Error al actualizar tarifa:",
      updateError.code,
      updateError.message,
    );
    return { ok: false, error: mapearErrorTabulador(updateError.code) };
  }

  if (!actualizada) {
    return { ok: false, error: "No se pudo actualizar la tarifa." };
  }

  const { error: auditoriaError } = await supabase.from("auditoria").insert({
    accion: "actualizar_tabulador",
    entidad: "tabulador_poliza",
    entidad_id: id,
    actor_tipo: "personal",
    actor_id: user.id,
    metadata: {
      antes: {
        rango_renta_min: tarifaActual.rango_renta_min,
        rango_renta_max: tarifaActual.rango_renta_max,
        monto_poliza: tarifaActual.monto_poliza,
        vigente_desde: tarifaActual.vigente_desde,
        vigente_hasta: tarifaActual.vigente_hasta,
      },
      despues: { ...cambios },
    },
  });

  if (auditoriaError) {
    console.error(
      "No se pudo registrar auditoría del tabulador:",
      auditoriaError.code,
      auditoriaError.message,
    );
  }

  revalidatePath("/panel/tabulador");

  return { ok: true };
}
