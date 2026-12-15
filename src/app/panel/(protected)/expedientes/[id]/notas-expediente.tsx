"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actualizarNotasExpediente } from "../actions";

export function NotasExpediente({
  expedienteId,
  notas,
}: {
  expedienteId: string;
  notas: string;
}) {
  const router = useRouter();
  const [valor, setValor] = useState(notas);
  const [baseline, setBaseline] = useState(notas);
  const [notasPrevias, setNotasPrevias] = useState(notas);
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Sincroniza cambios de servidor solo si no hay edición pendiente.
  if (notas !== notasPrevias) {
    setNotasPrevias(notas);

    if (valor === baseline) {
      setValor(notas);
      setBaseline(notas);
    }
  }

  const hayCambios = valor !== baseline;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hayCambios || isPending) {
      return;
    }

    setError(null);
    setGuardado(false);

    startTransition(async () => {
      try {
        const result = await actualizarNotasExpediente(expedienteId, valor);

        if (!result.ok) {
          setError(result.error);
          return;
        }

        const normalizado = valor.trim().slice(0, 2000);
        setValor(normalizado);
        setBaseline(normalizado);
        setGuardado(true);
        router.refresh();
      } catch {
        setError("No se pudieron guardar las notas.");
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border bg-card p-4 shadow-card sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">Notas internas</h2>
        <p className="text-sm text-muted-foreground">
          Solo visibles para el personal de Raíz y Forma.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notas_expediente" className="sr-only">
          Notas internas
        </Label>
        <Textarea
          id="notas_expediente"
          value={valor}
          onChange={(event) => {
            setValor(event.target.value);
            setGuardado(false);
            setError(null);
          }}
          maxLength={2000}
          rows={3}
          placeholder="Agrega notas internas del expediente…"
          className="text-base md:text-sm"
          disabled={isPending}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          variant="outline"
          disabled={!hayCambios || isPending}
        >
          {isPending ? "Guardando…" : "Guardar notas"}
        </Button>
        {guardado && !hayCambios ? (
          <span role="status" className="text-xs font-medium text-primary">
            Cambios guardados
          </span>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-status-danger-foreground/20 bg-status-danger px-3 py-2 text-xs text-status-danger-foreground"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
