"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  cambiarEstatusExpediente,
  recalcularEstatusExpediente,
} from "../actions";
import type { CambiarEstatusResult } from "../types";

const MENSAJES_POR_ESTATUS: Record<string, string> = {
  recibiendo_informacion:
    "El expediente avanza automáticamente a “En revisión” cuando los actores empiezan a enviar información.",
  en_revision:
    "El expediente pasa automáticamente a “Completo, por aprobar” cuando los tres actores aceptan el aviso y cargan todos los documentos obligatorios.",
  completo_por_aprobar:
    "El checklist está completo. Revisa la información y aprueba el expediente para enviarlo a investigación.",
  listo_para_investigacion:
    "El expediente está aprobado por Raíz y Forma. Márcalo en investigación cuando lo envíes al proveedor.",
  en_investigacion:
    "Registra el resultado de la investigación: aprobado u observado.",
  observado:
    "Si el actor corrige lo observado, reabre la revisión para continuar el flujo.",
  aprobado: "El expediente está aprobado. No hay acciones pendientes.",
};

export function EstatusAcciones({
  expedienteId,
  estatus,
}: {
  expedienteId: string;
  estatus: string;
}) {
  const router = useRouter();
  const [nota, setNota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const mensaje = MENSAJES_POR_ESTATUS[estatus] ?? "";

  function ejecutar(accion: () => Promise<CambiarEstatusResult>) {
    setError(null);
    startTransition(async () => {
      const result = await accion();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNota("");
      router.refresh();
    });
  }

  function cambiar(nuevoEstatus: string) {
    ejecutar(() => cambiarEstatusExpediente(expedienteId, nuevoEstatus, nota));
  }

  function recalcular() {
    ejecutar(() => recalcularEstatusExpediente(expedienteId));
  }

  const mostrarNota = [
    "completo_por_aprobar",
    "listo_para_investigacion",
    "en_investigacion",
    "observado",
  ].includes(estatus);

  return (
    <section
      className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6"
      aria-labelledby="estatus-acciones"
    >
      <div className="space-y-1">
        <h2
          id="estatus-acciones"
          className="font-heading text-xl font-semibold"
        >
          Control de estatus
        </h2>
        <p className="text-sm text-muted-foreground">{mensaje}</p>
      </div>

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
            {isPending ? "Guardando…" : "Aprobar para investigación"}
          </Button>
        ) : null}

        {estatus === "listo_para_investigacion" ? (
          <Button
            type="button"
            onClick={() => cambiar("en_investigacion")}
            disabled={isPending}
          >
            {isPending ? "Guardando…" : "Marcar en investigación"}
          </Button>
        ) : null}

        {estatus === "en_investigacion" ? (
          <>
            <Button
              type="button"
              onClick={() => cambiar("aprobado")}
              disabled={isPending}
            >
              {isPending ? "Guardando…" : "Aprobar"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => cambiar("observado")}
              disabled={isPending}
            >
              Observar
            </Button>
          </>
        ) : null}

        {estatus === "observado" ? (
          <Button
            type="button"
            onClick={() => cambiar("en_revision")}
            disabled={isPending}
          >
            {isPending ? "Guardando…" : "Reabrir revisión"}
          </Button>
        ) : null}

        {["recibiendo_informacion", "en_revision"].includes(estatus) ? (
          <Button
            type="button"
            variant="outline"
            onClick={recalcular}
            disabled={isPending}
          >
            {isPending ? "Recalculando…" : "Recalcular estatus"}
          </Button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  );
}
