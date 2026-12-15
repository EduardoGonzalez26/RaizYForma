"use client";

import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { revisarDocumento } from "../../actions";
import { NotaCorreccion } from "./nota-correccion";

export function RevisionDocumento({
  documentoId,
  estado,
  notaRevision,
  urlFirmada,
  onVerArchivo,
}: {
  documentoId: string;
  estado: string;
  notaRevision: string | null;
  urlFirmada: string | null;
  onVerArchivo: () => void;
}) {
  const router = useRouter();
  const [mostrarNota, setMostrarNota] = useState(false);
  const [nota, setNota] = useState(notaRevision ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function validar() {
    setError(null);
    startTransition(async () => {
      const result = await revisarDocumento(documentoId, "validado");
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMostrarNota(false);
      router.refresh();
    });
  }

  function guardarCorreccion() {
    setError(null);
    startTransition(async () => {
      const result = await revisarDocumento(documentoId, "por_corregir", nota);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMostrarNota(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onVerArchivo}
          disabled={isPending}
          title={!urlFirmada ? "Vista previa no disponible" : undefined}
        >
          <Eye className="size-3.5" aria-hidden="true" />
          Ver archivo
        </Button>
        {estado !== "validado" ? (
          <Button type="button" size="sm" onClick={validar} disabled={isPending}>
            {isPending ? "Guardando…" : "Validar"}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMostrarNota(true)}
          disabled={isPending}
        >
          {estado === "por_corregir" ? "Editar corrección" : "Por corregir"}
        </Button>
      </div>

      {mostrarNota ? (
        <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
          <NotaCorreccion
            id={`nota_${documentoId}`}
            value={nota}
            onChange={setNota}
            disabled={isPending}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={guardarCorreccion}
              disabled={isPending}
            >
              {isPending ? "Guardando…" : "Marcar por corregir"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setMostrarNota(false);
                setError(null);
              }}
              disabled={isPending}
            >
              Cancelar
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
