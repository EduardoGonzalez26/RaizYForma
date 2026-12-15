"use server";

import {
  esErrorFuncionInexistente,
  esFechaISOValida,
  type CotizacionPoliza,
  type CotizarPolizaInput,
  type CotizarPolizaResult,
} from "@/lib/expedientes-form";
import { createClient } from "@/lib/supabase/server";

const ERROR_TABULADOR =
  "No se pudo consultar el tabulador. Intenta de nuevo.";

export async function cotizarPoliza(
  input: CotizarPolizaInput,
): Promise<CotizarPolizaResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Tu sesión expiró. Vuelve a iniciar sesión." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("activo")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile?.activo) {
    return { ok: false, error: "Tu cuenta no está activa." };
  }

  const tipoInmueble = input?.tipo_inmueble;
  const tipoPoliza = input?.tipo_poliza;
  const montoRenta = input?.monto_renta;
  const fecha = input?.fecha;

  if (tipoInmueble !== "habitacional" && tipoInmueble !== "comercial") {
    return { ok: false, error: "Tipo de inmueble inválido." };
  }

  if (tipoPoliza !== "basica" && tipoPoliza !== "plus") {
    return { ok: false, error: "Tipo de póliza inválido." };
  }

  if (
    typeof montoRenta !== "number" ||
    !Number.isFinite(montoRenta) ||
    montoRenta <= 0 ||
    montoRenta > 9999999999
  ) {
    return { ok: false, error: "Monto de renta inválido." };
  }

  let fechaValida: string | undefined;

  if (fecha !== undefined) {
    if (typeof fecha !== "string" || !esFechaISOValida(fecha)) {
      return { ok: false, error: "Fecha inválida." };
    }
    fechaValida = fecha;
  }

  const args = {
    p_tipo_inmueble: tipoInmueble,
    p_tipo_poliza: tipoPoliza,
    p_monto_renta: montoRenta,
    ...(fechaValida ? { p_fecha: fechaValida } : {}),
  };

  const { data, error } = await supabase.rpc("cotizar_poliza", args);

  if (!error) {
    const fila = Array.isArray(data) ? data[0] : data;

    if (!fila) {
      return { ok: true, cotizacion: null };
    }

    const cotizacion: CotizacionPoliza = {
      monto: Number(fila.monto_poliza),
      rangoMin: Number(fila.rango_renta_min),
      rangoMax:
        fila.rango_renta_max === null || fila.rango_renta_max === undefined
          ? null
          : Number(fila.rango_renta_max),
      vigenteDesde: fila.vigente_desde ?? null,
      vigenteHasta: fila.vigente_hasta ?? null,
    };

    if (!Number.isFinite(cotizacion.monto) || !Number.isFinite(cotizacion.rangoMin)) {
      return { ok: true, cotizacion: null };
    }

    return { ok: true, cotizacion };
  }

  if (!esErrorFuncionInexistente(error)) {
    console.error("Error al cotizar póliza:", error.code, error.message);
    return { ok: false, error: ERROR_TABULADOR };
  }

  // La migración de cotizar_poliza aún puede no estar aplicada en remoto:
  // se calcula solo el monto con la función existente, sin rango ni vigencia.
  const { data: montoData, error: fallbackError } = await supabase.rpc(
    "calcular_monto_poliza",
    args,
  );

  if (fallbackError) {
    console.error(
      "Error al cotizar póliza (fallback):",
      fallbackError.code,
      fallbackError.message,
    );
    return { ok: false, error: ERROR_TABULADOR };
  }

  const montoValor: unknown = montoData;
  const monto =
    typeof montoValor === "number"
      ? montoValor
      : typeof montoValor === "string" && montoValor.trim() !== ""
        ? Number(montoValor)
        : null;

  if (monto === null || !Number.isFinite(monto)) {
    return { ok: true, cotizacion: null };
  }

  return {
    ok: true,
    cotizacion: {
      monto,
      rangoMin: null,
      rangoMax: null,
      vigenteDesde: null,
      vigenteHasta: null,
    },
  };
}
