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
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setGuardado(false);

    startTransition(async () => {
      const result = await actualizarNotasExpediente(expedienteId, valor);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setGuardado(true);
      router.refresh();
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
        <Label htmlFor="notas_expediente">Notas</Label>
        <Textarea
          id="notas_expediente"
          value={valor}
          onChange={(event) => {
            setValor(event.target.value);
            setGuardado(false);
          }}
          maxLength={2000}
          rows={3}
          placeholder="Agrega notas internas del expediente…"
          className="text-base md:text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={isPending}>
          {isPending ? "Guardando…" : "Guardar notas"}
        </Button>
        {guardado ? (
          <span className="text-xs text-primary">Notas guardadas.</span>
        ) : null}
        {error ? (
          <span role="alert" className="text-xs text-destructive">
            {error}
          </span>
        ) : null}
      </div>
    </form>
  );
}
