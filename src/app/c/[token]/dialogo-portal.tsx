"use client";

import { cn } from "cn";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export function DialogoPortal({
  abierto,
  titulo,
  descripcion,
  onCerrar,
  children,
  tamano = "md",
  pendiente = false,
}: {
  abierto: boolean;
  titulo: string;
  descripcion?: string;
  onCerrar: () => void;
  children: ReactNode;
  tamano?: "md" | "lg";
  pendiente?: boolean;
}) {
  const tituloId = useId();
  const descripcionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const pendienteRef = useRef(pendiente);
  const onCerrarRef = useRef(onCerrar);

  useEffect(() => {
    pendienteRef.current = pendiente;
    onCerrarRef.current = onCerrar;
  });

  useEffect(() => {
    if (!abierto) {
      return;
    }

    const focoPrevio =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflowPrevio = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const enfocableInicial =
      panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ??
      cerrarRef.current;
    enfocableInicial?.focus();

    function manejarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();

        if (!pendienteRef.current) {
          onCerrarRef.current();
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
      document.body.style.overflow = overflowPrevio;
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
          onCerrar();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={descripcion ? descripcionId : undefined}
        className={cn(
          "flex max-h-[92vh] w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl",
          tamano === "lg" ? "max-w-3xl" : "max-w-md",
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <h2
              id={tituloId}
              className="break-words font-heading text-lg font-semibold"
            >
              {titulo}
            </h2>
            {descripcion ? (
              <p
                id={descripcionId}
                className="text-xs text-muted-foreground"
              >
                {descripcion}
              </p>
            ) : null}
          </div>
          <Button
            ref={cerrarRef}
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onCerrar}
            disabled={pendiente}
            aria-label="Cerrar"
            className="-mr-1 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
