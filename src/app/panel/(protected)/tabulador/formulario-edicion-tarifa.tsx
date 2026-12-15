"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  formatearRangoTarifa,
  parsearCambiosTarifa,
  type CampoCambiosTarifa,
  type TarifaTabulador,
} from "@/lib/tabulador";
import { actualizarTarifa } from "./actions";

type FormularioEdicionTarifaProps = {
  tarifa: TarifaTabulador;
  onGuardada: () => void;
  onCancelar: () => void;
};

type ErrorFormulario = {
  mensaje: string;
  campo?: CampoCambiosTarifa;
};

export function FormularioEdicionTarifa({
  tarifa,
  onGuardada,
  onCancelar,
}: FormularioEdicionTarifaProps) {
  const idBase = useId();
  const [rangoMin, setRangoMin] = useState(String(tarifa.rango_renta_min));
  const [rangoMax, setRangoMax] = useState(
    tarifa.rango_renta_max === null ? "" : String(tarifa.rango_renta_max),
  );
  const [monto, setMonto] = useState(String(tarifa.monto_poliza));
  const [vigenteDesde, setVigenteDesde] = useState(tarifa.vigente_desde);
  const [vigenteHasta, setVigenteHasta] = useState(tarifa.vigente_hasta ?? "");
  const [error, setError] = useState<ErrorFormulario | null>(null);
  const [guardando, setGuardando] = useState(false);

  const idError = `${idBase}-error`;
  const idCampo = (campo: CampoCambiosTarifa) => `${idBase}-${campo}`;

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando) {
      return;
    }

    const resultado = parsearCambiosTarifa({
      rango_renta_min: rangoMin,
      rango_renta_max: rangoMax,
      monto_poliza: monto,
      vigente_desde: vigenteDesde,
      vigente_hasta: vigenteHasta,
    });

    if (!resultado.ok) {
      setError({ mensaje: resultado.error, campo: resultado.campo });
      if (resultado.campo) {
        document.getElementById(idCampo(resultado.campo))?.focus();
      }
      return;
    }

    setError(null);
    setGuardando(true);

    try {
      const respuesta = await actualizarTarifa({
        id: tarifa.id,
        ...resultado.cambios,
      });

      if (!respuesta.ok) {
        setError({ mensaje: respuesta.error });
        setGuardando(false);
        return;
      }

      setGuardando(false);
      onGuardada();
    } catch {
      setError({ mensaje: "No se pudo guardar la tarifa. Intenta de nuevo." });
      setGuardando(false);
    }
  }

  return (
    <form
      onSubmit={manejarEnvio}
      noValidate
      aria-label={`Editar tarifa ${formatearRangoTarifa(
        tarifa.rango_renta_min,
        tarifa.rango_renta_max,
      )}`}
      aria-busy={guardando}
      className="space-y-3"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={idCampo("rango_renta_min")}>
            Rango mínimo (MXN)
          </Label>
          <Input
            id={idCampo("rango_renta_min")}
            value={rangoMin}
            onChange={(event) => setRangoMin(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            disabled={guardando}
            className="tabular-nums"
            aria-invalid={error?.campo === "rango_renta_min" ? true : undefined}
            aria-describedby={
              error?.campo === "rango_renta_min" ? idError : undefined
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={idCampo("rango_renta_max")}>
            Rango máximo (MXN)
          </Label>
          <Input
            id={idCampo("rango_renta_max")}
            value={rangoMax}
            onChange={(event) => setRangoMax(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            placeholder="Sin tope"
            disabled={guardando}
            className="tabular-nums"
            aria-invalid={error?.campo === "rango_renta_max" ? true : undefined}
            aria-describedby={
              error?.campo === "rango_renta_max" ? idError : undefined
            }
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={idCampo("monto_poliza")}>
            Monto de póliza (sin IVA)
          </Label>
          <Input
            id={idCampo("monto_poliza")}
            value={monto}
            onChange={(event) => setMonto(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            disabled={guardando}
            className="tabular-nums"
            aria-invalid={error?.campo === "monto_poliza" ? true : undefined}
            aria-describedby={
              error?.campo === "monto_poliza" ? idError : undefined
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={idCampo("vigente_desde")}>Vigente desde</Label>
          <Input
            id={idCampo("vigente_desde")}
            type="date"
            value={vigenteDesde}
            onChange={(event) => setVigenteDesde(event.target.value)}
            disabled={guardando}
            className="tabular-nums"
            aria-invalid={error?.campo === "vigente_desde" ? true : undefined}
            aria-describedby={
              error?.campo === "vigente_desde" ? idError : undefined
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={idCampo("vigente_hasta")}>Vigente hasta</Label>
          <Input
            id={idCampo("vigente_hasta")}
            type="date"
            value={vigenteHasta}
            onChange={(event) => setVigenteHasta(event.target.value)}
            disabled={guardando}
            className="tabular-nums"
            aria-invalid={error?.campo === "vigente_hasta" ? true : undefined}
            aria-describedby={
              error?.campo === "vigente_hasta" ? idError : undefined
            }
          />
        </div>
      </div>

      {error ? (
        <p id={idError} role="alert" className="text-sm text-destructive">
          {error.mensaje}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancelar}
          disabled={guardando}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
