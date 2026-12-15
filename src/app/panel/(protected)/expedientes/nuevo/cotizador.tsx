"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calculator } from "lucide-react";
import {
  esFechaISOValida,
  formatearRangoRenta,
  parsearMontoRentaOpcional,
  type CotizacionPoliza,
} from "@/lib/expedientes-form";
import {
  formatCurrency,
  formatDateOnly,
  tipoInmuebleLabels,
  tipoPolizaLabels,
} from "@/lib/format";
import { cotizarPoliza } from "./cotizador-actions";

export type EstadoCotizador =
  | { status: "mensaje"; mensaje: string }
  | { status: "cargando" }
  | { status: "sin-tarifa" }
  | { status: "error"; error: string }
  | { status: "ok"; cotizacion: CotizacionPoliza };

type ResultadoPendiente = {
  clave: string;
  estado: "ok" | "sin-tarifa" | "error";
  cotizacion: CotizacionPoliza | null;
  error?: string;
};

type TipoInmueble = "habitacional" | "comercial";
type TipoPoliza = "basica" | "plus";

export function useCotizacionPoliza({
  tipoInmueble,
  tipoPoliza,
  montoRentaRaw,
  fechaInicio,
}: {
  tipoInmueble: TipoInmueble;
  tipoPoliza: TipoPoliza;
  montoRentaRaw: string;
  fechaInicio: string;
}) {
  const montoRenta = useMemo(
    () => parsearMontoRentaOpcional(montoRentaRaw),
    [montoRentaRaw],
  );
  const tieneMonto = montoRenta !== null;
  const fechaValida = esFechaISOValida(fechaInicio) ? fechaInicio : "";
  const clave =
    tieneMonto && fechaValida
      ? `${tipoInmueble}|${tipoPoliza}|${montoRenta}|${fechaValida}`
      : "";
  const [resultado, setResultado] = useState<ResultadoPendiente | null>(null);
  const solicitudRef = useRef(0);

  useEffect(() => {
    if (!clave || montoRenta === null) {
      return;
    }

    const id = ++solicitudRef.current;
    const timeout = window.setTimeout(async () => {
      try {
        const respuesta = await cotizarPoliza({
          tipo_inmueble: tipoInmueble,
          tipo_poliza: tipoPoliza,
          monto_renta: montoRenta,
          fecha: fechaValida,
        });

        if (id !== solicitudRef.current) {
          return;
        }

        if (!respuesta.ok) {
          setResultado({
            clave,
            estado: "error",
            cotizacion: null,
            error: respuesta.error,
          });
          return;
        }

        if (!respuesta.cotizacion) {
          setResultado({
            clave,
            estado: "sin-tarifa",
            cotizacion: null,
          });
          return;
        }

        setResultado({
          clave,
          estado: "ok",
          cotizacion: respuesta.cotizacion,
        });
      } catch {
        if (id !== solicitudRef.current) {
          return;
        }

        setResultado({
          clave,
          estado: "error",
          cotizacion: null,
          error: "No se pudo consultar el tabulador. Intenta de nuevo.",
        });
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      if (solicitudRef.current === id) {
        solicitudRef.current += 1;
      }
    };
  }, [clave, tipoInmueble, tipoPoliza, montoRenta, fechaValida]);

  let estado: EstadoCotizador;

  if (!tieneMonto) {
    estado = {
      status: "mensaje",
      mensaje: "Captura la renta mensual para estimar el monto.",
    };
  } else if (!fechaValida) {
    estado = {
      status: "mensaje",
      mensaje: "Selecciona la fecha de inicio para consultar el tabulador.",
    };
  } else if (!resultado || resultado.clave !== clave) {
    estado = { status: "cargando" };
  } else if (resultado.estado === "error") {
    estado = {
      status: "error",
      error: resultado.error ?? "No se pudo consultar el tabulador.",
    };
  } else if (resultado.estado === "sin-tarifa" || !resultado.cotizacion) {
    estado = { status: "sin-tarifa" };
  } else {
    estado = { status: "ok", cotizacion: resultado.cotizacion };
  }

  return {
    estado,
    montoRenta,
    cotizacion: estado.status === "ok" ? estado.cotizacion : null,
  };
}

export function CotizadorPoliza({
  estado,
  tipoInmueble,
  tipoPoliza,
  montoRenta,
}: {
  estado: EstadoCotizador;
  tipoInmueble: TipoInmueble;
  tipoPoliza: TipoPoliza;
  montoRenta: number | null;
}) {
  const cargando = estado.status === "cargando";
  const tipoLabel = tipoInmuebleLabels[tipoInmueble] ?? tipoInmueble;
  const polizaLabel = tipoPolizaLabels[tipoPoliza] ?? tipoPoliza;

  return (
    <aside
      className="flex h-full flex-col gap-3 rounded-xl border border-primary/15 bg-secondary/60 p-4"
      aria-live="polite"
      aria-busy={cargando}
      aria-label="Cotizador de póliza"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Calculator aria-hidden="true" className="size-4" />
        Cotizador
      </div>

      {estado.status === "mensaje" ? (
        <p className="text-sm text-muted-foreground">{estado.mensaje}</p>
      ) : null}

      {estado.status === "cargando" ? (
        <div className="space-y-2">
          <div
            aria-hidden="true"
            className="h-3 w-24 animate-pulse rounded bg-muted"
          />
          <div
            aria-hidden="true"
            className="h-8 w-32 animate-pulse rounded bg-muted"
          />
          <p className="text-xs text-muted-foreground">Calculando…</p>
        </div>
      ) : null}

      {estado.status === "sin-tarifa" ? (
        <p className="text-sm text-muted-foreground">
          No hay tarifa vigente para esa fecha, tipo de póliza o monto de renta.
        </p>
      ) : null}

      {estado.status === "error" ? (
        <p className="text-sm text-destructive">{estado.error}</p>
      ) : null}

      {estado.status === "ok" ? (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Monto estimado de póliza (sin IVA)
          </p>
          <p className="font-heading text-2xl font-semibold tabular-nums text-primary">
            {formatCurrency(estado.cotizacion.monto)}
          </p>
          <div className="space-y-1 text-xs text-muted-foreground">
            {estado.cotizacion.rangoMin !== null ? (
              <>
                <p>
                  {tipoLabel} · Póliza {polizaLabel}
                </p>
                <p className="tabular-nums">
                  Rango aplicado:{" "}
                  {formatearRangoRenta(
                    estado.cotizacion.rangoMin,
                    estado.cotizacion.rangoMax,
                  )}
                </p>
              </>
            ) : (
              <p className="tabular-nums">
                {tipoLabel} · Póliza {polizaLabel} · Renta{" "}
                {formatCurrency(montoRenta)}
              </p>
            )}
            {estado.cotizacion.vigenteDesde ? (
              <p className="tabular-nums">
                {estado.cotizacion.vigenteHasta
                  ? `Vigencia: ${formatDateOnly(
                      estado.cotizacion.vigenteDesde,
                    )} – ${formatDateOnly(estado.cotizacion.vigenteHasta)}`
                  : `Vigencia desde ${formatDateOnly(
                      estado.cotizacion.vigenteDesde,
                    )}`}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
