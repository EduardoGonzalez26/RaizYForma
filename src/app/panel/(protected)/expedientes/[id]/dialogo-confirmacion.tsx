"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DialogoConfirmacion({
  abierto,
  titulo,
  descripcion,
  textoConfirmar,
  textoCancelar = "Cancelar",
  pendiente = false,
  destructivo = false,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  textoConfirmar: string;
  textoCancelar?: string;
  pendiente?: boolean;
  destructivo?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const tituloId = useId();
  const descripcionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const pendienteRef = useRef(pendiente);
  const onCancelarRef = useRef(onCancelar);

  useEffect(() => {
    pendienteRef.current = pendiente;
    onCancelarRef.current = onCancelar;
  });

  useEffect(() => {
    if (!abierto) {
      return;
    }

    const focoPrevio =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    cancelarRef.current?.focus();

    function manejarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();

        if (!pendienteRef.current) {
          onCancelarRef.current();
        }
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const panel = panelRef.current;

      if (!panel) {
        return;
      }

      const enfocables = Array.from(
        panel.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES),
      );

      if (enfocables.length === 0) {
        event.preventDefault();
        return;
      }

      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];

      if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault();
        ultimo?.focus();
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primero?.focus();
      }
    }

    document.addEventListener("keydown", manejarTecla);

    return () => {
      document.removeEventListener("keydown", manejarTecla);
      focoPrevio?.focus();
    };
  }, [abierto]);

  if (!abierto) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !pendiente) {
          onCancelar();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={descripcionId}
        className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-5 shadow-xl"
      >
        <div className="space-y-1.5">
          <h2 id={tituloId} className="font-heading text-lg font-semibold">
            {titulo}
          </h2>
          <p id={descripcionId} className="text-sm text-muted-foreground">
            {descripcion}
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            ref={cancelarRef}
            type="button"
            variant="outline"
            onClick={onCancelar}
            disabled={pendiente}
          >
            {textoCancelar}
          </Button>
          <Button
            type="button"
            variant={destructivo ? "destructive" : "default"}
            onClick={onConfirmar}
            disabled={pendiente}
          >
            {textoConfirmar}
          </Button>
        </div>
      </div>
    </div>
  );
}
