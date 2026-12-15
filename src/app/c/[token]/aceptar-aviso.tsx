"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  AVISO_PRIVACIDAD_PARRAFOS,
  AVISO_PRIVACIDAD_VERSION,
} from "@/lib/aviso-privacidad";
import { aceptarAvisoPrivacidad } from "./actions";

export function AceptarAvisoPrivacidad({ token }: { token: string }) {
  const router = useRouter();
  const [aceptado, setAceptado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!aceptado) {
      setError("Marca la casilla para aceptar el aviso de privacidad.");
      return;
    }

    setError(null);

    startTransition(async () => {
      const result = await aceptarAvisoPrivacidad(token);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border bg-card p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-heading text-xl font-semibold">
          Aviso de privacidad
        </h2>
        <span className="rounded-full bg-status-warning px-2.5 py-1 text-xs font-medium text-status-warning-foreground">
          Versión preliminar
        </span>
      </div>

      <p className="text-sm text-muted-foreground">
        Antes de capturar tus datos, lee y acepta el aviso de privacidad.
      </p>

      <div className="space-y-3 text-sm leading-relaxed">
        {AVISO_PRIVACIDAD_PARRAFOS.map((parrafo, index) => (
          <p key={index}>{parrafo}</p>
        ))}
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-muted/30 p-4 text-sm">
        <input
          type="checkbox"
          checked={aceptado}
          onChange={(event) => setAceptado(event.target.checked)}
          disabled={isPending}
          className="mt-0.5 size-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        <span>
          He leído y acepto el aviso de privacidad (versión{" "}
          {AVISO_PRIVACIDAD_VERSION}).
        </span>
      </label>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full sm:w-auto"
        disabled={isPending}
      >
        {isPending ? "Procesando…" : "Aceptar y continuar"}
      </Button>
    </form>
  );
}
