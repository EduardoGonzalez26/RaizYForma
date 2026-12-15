"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  formatearTituloEdicionTarifa,
  type TarifaTabulador,
} from "@/lib/tabulador";
import { FormularioEdicionTarifa } from "./formulario-edicion-tarifa";

type DialogoEdicionTarifaProps = {
  tarifa: TarifaTabulador;
  onCerrar: () => void;
  onGuardada: () => void;
};

const SELECTOR_FOCALIZABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DialogoEdicionTarifa({
  tarifa,
  onCerrar,
  onGuardada,
}: DialogoEdicionTarifaProps) {
  const tituloId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const disparadorRef = useRef<HTMLElement | null>(null);
  const onCerrarRef = useRef(onCerrar);

  useEffect(() => {
    onCerrarRef.current = onCerrar;
  });

  useEffect(() => {
    disparadorRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const primerCampo =
      panelRef.current?.querySelector<HTMLElement>(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      ) ??
      panelRef.current?.querySelector<HTMLElement>(SELECTOR_FOCALIZABLES);
    primerCampo?.focus();

    function manejarTeclado(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCerrarRef.current();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focalizables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            SELECTOR_FOCALIZABLES,
          ),
        );
        if (focalizables.length === 0) {
          return;
        }
        const primero = focalizables[0];
        const ultimo = focalizables[focalizables.length - 1];

        if (event.shiftKey && document.activeElement === primero) {
          event.preventDefault();
          ultimo.focus();
        } else if (!event.shiftKey && document.activeElement === ultimo) {
          event.preventDefault();
          primero.focus();
        }
      }
    }

    document.addEventListener("keydown", manejarTeclado);

    return () => {
      document.removeEventListener("keydown", manejarTeclado);
      document.body.style.overflow = overflowAnterior;

      const disparador = disparadorRef.current;
      if (disparador && document.contains(disparador)) {
        disparador.focus();
      }
    };
  }, []);

  function manejarClickFondo(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      onCerrarRef.current();
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-foreground/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={manejarClickFondo}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="relative w-full max-w-2xl rounded-t-2xl border border-border bg-card p-4 shadow-xl sm:rounded-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <h2
              id={tituloId}
              className="font-heading text-xl font-semibold tracking-tight text-foreground"
            >
              {formatearTituloEdicionTarifa(tarifa)}
            </h2>
            <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              El cambio aplica a nuevos expedientes o al recalcular
              estatus/montos.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onCerrarRef.current()}
            aria-label="Cerrar edición"
            className="-mt-1 -mr-1 shrink-0 text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <div className="mt-4">
          <FormularioEdicionTarifa
            tarifa={tarifa}
            onGuardada={onGuardada}
            onCancelar={() => onCerrarRef.current()}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
