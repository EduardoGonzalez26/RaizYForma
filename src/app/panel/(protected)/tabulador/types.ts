export type ActualizarTarifaInput = {
  id: string;
  rango_renta_min: number;
  rango_renta_max: number | null;
  monto_poliza: number;
  vigente_desde: string;
  vigente_hasta: string | null;
};

export type ActualizarTarifaResult =
  | { ok: true }
  | { ok: false; error: string };
