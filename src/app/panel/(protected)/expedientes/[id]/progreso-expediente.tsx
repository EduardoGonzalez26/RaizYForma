"use client";

import { cn } from "cn";
import { Info, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { estatusLabels, rolActorLabels } from "@/lib/format";
import {
  obtenerProgresoEstatus,
  type ProgresoEstatus,
} from "@/lib/progreso-expediente";
import {
  progresoActorBadgeClasses,
  progresoActorBarClasses,
  type ProgresoActor,
} from "@/lib/progreso-actores";
import {
  cambiarEstatusExpediente,
  recalcularEstatusExpediente,
} from "../actions";
import type { CambiarEstatusResult } from "../types";
import { StepperExpediente } from "./stepper-expediente";

const ESTATUS_CON_NOTA = [
  "completo_por_aprobar",
  "listo_para_investigacion",
  "en_investigacion",
  "observado",
];

function FranjaActores({ actores }: { actores: ProgresoActor[] }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Avance de actores
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <ul className="grid gap-3 sm:grid-cols-3">
        {actores.map((actor) => {
          const rolLabel = rolActorLabels[actor.rol] ?? actor.rol;
          const porcentaje = Math.round((actor.hitosCompletados / 3) * 100);

          return (
            <li
              key={actor.rol}
              className="rounded-lg border border-border bg-muted/20 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {rolLabel}
                  </p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {actor.existe ? actor.nombre : "Sin registrar"}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                    progresoActorBadgeClasses[actor.estado],
                  )}
                >
                  {actor.estadoLabel}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={3}
                  aria-valuenow={actor.hitosCompletados}
                  aria-label={`Avance de ${rolLabel}: ${actor.hitosCompletados} de 3 hitos`}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-500",
                      progresoActorBarClasses[actor.estado],
                    )}
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {actor.hitosCompletados}/3
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MensajeEtapa({ progreso }: { progreso: ProgresoEstatus }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm",
        progreso.esExcepcion
          ? "border-status-danger-foreground/20 bg-status-danger text-status-danger-foreground"
          : "border-border bg-muted/40 text-muted-foreground",
      )}
    >
      <Info
        aria-hidden="true"
        className={cn(
          "mt-0.5 size-4 shrink-0",
          progreso.esExcepcion
            ? "text-status-danger-foreground"
            : "text-primary",
        )}
      />
      <p>{progreso.mensaje}</p>
    </div>
  );
}

export function ProgresoExpediente({
  expedienteId,
  estatus,
  actores,
}: {
  expedienteId: string;
  estatus: string;
  actores: ProgresoActor[];
}) {
  const router = useRouter();
  const [nota, setNota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [accion, setAccion] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const progreso = obtenerProgresoEstatus(estatus);
  const mostrarNota = ESTATUS_CON_NOTA.includes(estatus);

  function ejecutar(
    tipo: string,
    accionEstatus: () => Promise<CambiarEstatusResult>,
    exito?: (resultado: { estatus: string }) => string,
  ) {
    setError(null);
    setFeedback(null);
    setAccion(tipo);

    startTransition(async () => {
      try {
        const result = await accionEstatus();

        if (!result.ok) {
          setError(result.error);
          return;
        }

        if (tipo !== "recalcular") {
          setNota("");
        }

        setFeedback(exito ? exito(result) : null);
        router.refresh();
      } catch {
        setError(
          tipo === "recalcular"
            ? "No se pudo recalcular el estatus."
            : "No se pudo cambiar el estatus.",
        );
      } finally {
        setAccion(null);
      }
    });
  }

  function cambiar(nuevoEstatus: string) {
    ejecutar(nuevoEstatus, () =>
      cambiarEstatusExpediente(expedienteId, nuevoEstatus, nota),
    );
  }

  function recalcular() {
    ejecutar(
      "recalcular",
      () => recalcularEstatusExpediente(expedienteId),
      (resultado) =>
        `Estatus actualizado: ${
          estatusLabels[resultado.estatus] ?? resultado.estatus
        }.`,
    );
  }

  return (
    <section
      className="space-y-5 rounded-xl border bg-card p-4 shadow-card sm:p-6"
      aria-labelledby="estatus-acciones"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="estatus-acciones"
            className="font-heading text-xl font-semibold"
          >
            Progreso del expediente
          </h2>
          <p className="text-sm text-muted-foreground">
            Etapa actual y avance de captura de los tres actores.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={recalcular}
          disabled={isPending}
          className="-mr-1 shrink-0 text-muted-foreground hover:text-foreground"
        >
          {accion === "recalcular" ? (
            <>
              <Loader2
                aria-hidden="true"
                className="size-3.5 animate-spin motion-reduce:animate-none"
              />
              Recalculando…
            </>
          ) : (
            <>
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Recalcular
            </>
          )}
        </Button>
      </div>

      <StepperExpediente progreso={progreso} />
      <MensajeEtapa progreso={progreso} />
      <FranjaActores actores={actores} />

      <div className="space-y-3 border-t border-border pt-4">
        {mostrarNota ? (
          <div className="space-y-2">
            <Label htmlFor="nota_estatus">
              Nota para el historial (opcional)
            </Label>
            <Textarea
              id="nota_estatus"
              value={nota}
              onChange={(event) => setNota(event.target.value)}
              maxLength={1000}
              rows={2}
              placeholder="Ej. Documentos revisados, se envía a investigación…"
              className="text-base md:text-sm"
              disabled={isPending}
            />
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {estatus === "completo_por_aprobar" ? (
            <Button
              type="button"
              onClick={() => cambiar("listo_para_investigacion")}
              disabled={isPending}
            >
              {accion === "listo_para_investigacion"
                ? "Guardando…"
                : "Aprobar para investigación"}
            </Button>
          ) : null}

          {estatus === "listo_para_investigacion" ? (
            <Button
              type="button"
              onClick={() => cambiar("en_investigacion")}
              disabled={isPending}
            >
              {accion === "en_investigacion"
                ? "Guardando…"
                : "Marcar en investigación"}
            </Button>
          ) : null}

          {estatus === "en_investigacion" ? (
            <>
              <Button
                type="button"
                onClick={() => cambiar("aprobado")}
                disabled={isPending}
              >
                {accion === "aprobado" ? "Guardando…" : "Aprobar"}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => cambiar("observado")}
                disabled={isPending}
              >
                {accion === "observado" ? "Guardando…" : "Observar"}
              </Button>
            </>
          ) : null}

          {estatus === "observado" ? (
            <Button
              type="button"
              onClick={() => cambiar("en_revision")}
              disabled={isPending}
            >
              {accion === "en_revision" ? "Guardando…" : "Reabrir revisión"}
            </Button>
          ) : null}
        </div>

        {feedback ? (
          <p role="status" className="text-xs text-primary">
            {feedback}
          </p>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-status-danger-foreground/20 bg-status-danger px-3 py-2 text-xs text-status-danger-foreground"
          >
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
