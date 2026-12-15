"use client";

import {
  ClipboardList,
  FileCheck2,
  Loader2,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  AVISO_PRIVACIDAD_RESUMEN,
  AVISO_PRIVACIDAD_VERSION,
  type PuntoResumenAviso,
} from "@/lib/aviso-privacidad";
import { aceptarAvisoPrivacidad } from "./actions";
import { AvisoParrafos } from "./aviso-parrafos";

const ICONOS_RESUMEN: Record<PuntoResumenAviso["icono"], LucideIcon> = {
  datos: ClipboardList,
  finalidades: FileCheck2,
  seguridad: ShieldCheck,
};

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
      className="space-y-5 rounded-xl border bg-card p-4 shadow-card sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">
          Aviso de privacidad
        </h2>
        <p className="text-sm text-muted-foreground">
          Antes de capturar tus datos, lee y acepta el aviso de privacidad.
        </p>
      </div>

      <ul className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {AVISO_PRIVACIDAD_RESUMEN.map((punto) => {
          const Icono = ICONOS_RESUMEN[punto.icono];

          return (
            <li
              key={punto.icono}
              className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                <Icono className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium">{punto.titulo}</p>
                <p className="text-xs leading-snug text-muted-foreground">
                  {punto.texto}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <AvisoParrafos className="space-y-3 text-sm leading-relaxed" />

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-muted/30 p-4 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card">
        <input
          type="checkbox"
          checked={aceptado}
          onChange={(event) => setAceptado(event.target.checked)}
          disabled={isPending}
          className="mt-0.5 size-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        <span>
          He leído y acepto el aviso de privacidad{" "}
          <span className="text-xs text-muted-foreground">
            (versión {AVISO_PRIVACIDAD_VERSION})
          </span>
          .
        </span>
      </label>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full transition-opacity disabled:cursor-not-allowed disabled:pointer-events-auto disabled:opacity-50 sm:w-auto"
        disabled={!aceptado || isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Registrando aceptación...
          </>
        ) : (
          "Aceptar y continuar"
        )}
      </Button>
    </form>
  );
}
