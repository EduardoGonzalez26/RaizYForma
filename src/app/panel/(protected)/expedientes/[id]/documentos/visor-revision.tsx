"use client";

import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  estadoDocumentoBadgeClasses,
  estadoDocumentoLabels,
} from "@/lib/documentos";
import { formatDateTime, formatFileSize, rolActorLabels } from "@/lib/format";
import { clasificarContenidoDocumento } from "@/lib/portal-captura";
import type {
  DocumentoCargadoRevision,
  ItemRevision,
} from "@/lib/revision-documentos";
import { revisarDocumento } from "../../actions";
import { NotaCorreccion } from "./nota-correccion";

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export type VisorRevisionProps = {
  documento: DocumentoCargadoRevision;
  indice: number;
  total: number;
  puedeAnterior: boolean;
  puedeSiguiente: boolean;
  onAnterior: () => void;
  onSiguiente: () => void;
  onCerrar: () => void;
};

function ContenidoVistaPrevia({ item }: { item: ItemRevision }) {
  const [zoom, setZoom] = useState(100);
  const url = item.urlFirmada;
  const nombre = item.nombreArchivo ?? item.nombre;

  if (!url) {
    return (
      <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        No se pudo generar la vista previa del archivo en este momento.
      </p>
    );
  }

  const contenido = clasificarContenidoDocumento({
    mime: item.mime ?? "",
    nombreArchivo: item.nombreArchivo,
  });

  return (
    <div className="flex h-full min-h-[40vh] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {contenido === "imagen" ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => setZoom((actual) => Math.max(100, actual - 25))}
                disabled={zoom <= 100}
                aria-label="Alejar"
              >
                <ZoomOut className="size-3.5" aria-hidden="true" />
              </Button>
              <span className="min-w-12 text-center text-xs tabular-nums text-muted-foreground">
                {zoom}%
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => setZoom((actual) => Math.min(200, actual + 25))}
                disabled={zoom >= 200}
                aria-label="Acercar"
              >
                <ZoomIn className="size-3.5" aria-hidden="true" />
              </Button>
              {zoom !== 100 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setZoom(100)}
                >
                  Restablecer
                </Button>
              ) : null}
            </>
          ) : (
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {contenido === "pdf" ? "Vista previa PDF" : "Vista previa"}
            </span>
          )}
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "text-muted-foreground hover:text-foreground",
          )}
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
          Abrir en nueva pestaña
        </a>
      </div>

      {contenido === "pdf" ? (
        <iframe
          src={url}
          title={`Vista previa de ${nombre}`}
          className="min-h-[50vh] w-full flex-1 rounded-lg border border-border bg-card lg:min-h-[62vh]"
        />
      ) : contenido === "imagen" ? (
        <div className="flex max-h-[68vh] flex-1 items-start justify-center overflow-auto rounded-lg border border-border bg-card p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`Vista previa de ${nombre}`}
            style={{
              width: `${zoom}%`,
              maxWidth: zoom === 100 ? "100%" : "none",
            }}
            className="h-auto rounded object-contain"
          />
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          No se puede mostrar una vista previa de este archivo. Puedes abrirlo
          en una pestaña nueva.
        </p>
      )}
    </div>
  );
}

function PanelDecisionRevision({
  documentoId,
  estado,
  notaRevision,
}: {
  documentoId: string;
  estado: string;
  notaRevision: string | null;
}) {
  const router = useRouter();
  const [nota, setNota] = useState(notaRevision ?? "");
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function ejecutar(nuevoEstado: "validado" | "por_corregir") {
    setError(null);
    setExito(null);

    startTransition(async () => {
      const resultado = await revisarDocumento(
        documentoId,
        nuevoEstado,
        nuevoEstado === "por_corregir" ? nota : undefined,
      );

      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }

      setExito(
        nuevoEstado === "validado"
          ? "Documento validado."
          : "Documento marcado por corregir.",
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <NotaCorreccion
        id={`nota_visor_${documentoId}`}
        value={nota}
        onChange={setNota}
        disabled={isPending}
        rows={3}
      />

      <div className="flex flex-wrap gap-2">
        {estado !== "validado" ? (
          <Button
            type="button"
            size="sm"
            onClick={() => ejecutar("validado")}
            disabled={isPending}
          >
            {isPending ? "Guardando…" : "Validar"}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => ejecutar("por_corregir")}
          disabled={isPending}
        >
          Por corregir
        </Button>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {exito ? (
        <p role="status" className="text-xs font-medium text-status-approved-foreground">
          {exito}
        </p>
      ) : null}
    </div>
  );
}

export function VisorRevision({
  documento,
  indice,
  total,
  puedeAnterior,
  puedeSiguiente,
  onAnterior,
  onSiguiente,
  onCerrar,
}: VisorRevisionProps) {
  const tituloId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const onCerrarRef = useRef(onCerrar);

  useEffect(() => {
    onCerrarRef.current = onCerrar;
  });

  useEffect(() => {
    const focoPrevio =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflowPrevio = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    cerrarRef.current?.focus();

    function manejarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCerrarRef.current();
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
  }, []);

  const { actor, item } = documento;
  const nombreArchivo = item.nombreArchivo ?? "Archivo cargado";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-2 sm:p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          onCerrar();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {rolActorLabels[actor.rol] ?? actor.rol} · {actor.nombre}
            </p>
            <h2
              id={tituloId}
              className="truncate font-heading text-lg font-semibold"
              title={item.nombre}
            >
              {item.nombre}
            </h2>
          </div>
          <Button
            ref={cerrarRef}
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onCerrar}
            aria-label="Cerrar visor"
            className="-mr-1 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div className="min-h-0 shrink-0 space-y-3 bg-muted/20 p-3 sm:p-4 lg:flex-1 lg:overflow-y-auto">
            <ContenidoVistaPrevia key={item.id} item={item} />
          </div>

          <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-border p-4 sm:p-5 lg:w-[380px] lg:overflow-y-auto lg:border-t-0 lg:border-l">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Requisito
              </p>
              <p className="text-sm font-medium text-foreground">
                {item.nombre}
                {item.obligatorio ? (
                  <span className="ml-1 text-destructive">*</span>
                ) : (
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                    Opcional
                  </span>
                )}
              </p>
              {item.descripcion ? (
                <p className="text-xs text-muted-foreground">
                  {item.descripcion}
                </p>
              ) : null}
            </div>

            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-lg border border-border bg-muted/20 p-3 text-xs">
              <dt className="text-muted-foreground">Archivo</dt>
              <dd className="break-all font-medium" title={nombreArchivo}>
                {nombreArchivo}
              </dd>
              <dt className="text-muted-foreground">Peso</dt>
              <dd className="tabular-nums">
                {formatFileSize(item.tamanoBytes)}
              </dd>
              <dt className="text-muted-foreground">Fecha</dt>
              <dd className="tabular-nums">
                {item.subidoAt ? formatDateTime(item.subidoAt) : "—"}
              </dd>
              <dt className="text-muted-foreground">Estatus</dt>
              <dd>
                <span
                  data-testid="estado-documento"
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                    estadoDocumentoBadgeClasses[item.estado] ?? "",
                  )}
                >
                  {estadoDocumentoLabels[item.estado] ?? item.estado}
                </span>
              </dd>
            </dl>

            {item.documentoId ? (
              <PanelDecisionRevision
                key={item.id}
                documentoId={item.documentoId}
                estado={item.estado}
                notaRevision={item.notaRevision}
              />
            ) : null}

            <div className="mt-auto space-y-2 border-t border-border pt-3">
              <p className="text-xs tabular-nums text-muted-foreground">
                Documento {indice + 1} de {total}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onAnterior}
                  disabled={!puedeAnterior}
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  Anterior
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onSiguiente}
                  disabled={!puedeSiguiente}
                >
                  Siguiente por revisar
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
