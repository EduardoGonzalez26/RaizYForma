"use client";

import { cn } from "cn";
import {
  CheckCircle2,
  FileImage,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  estadoDocumentoBadgeClasses,
  estadoDocumentoLabels,
} from "@/lib/documentos";
import {
  formatDateTime,
  formatFileSize,
  rolActorLabels,
  tipoPersonaLabels,
} from "@/lib/format";
import { clasificarContenidoDocumento } from "@/lib/portal-captura";
import {
  contarRevision,
  FILTROS_ACTOR_REVISION,
  FILTROS_ESTADO_REVISION,
  filtrarActoresRevision,
  filtrarItemsPorActor,
  indiceAnteriorRevision,
  indiceSiguienteRevision,
  listaDocumentosCargados,
  ordenarActoresRevision,
  resumirRevision,
  textoResumenRevision,
  type ActorRevision,
  type FiltroActorRevision,
  type FiltroEstadoRevision,
  type ItemRevision,
} from "@/lib/revision-documentos";
import { FormularioCargaManual } from "./formulario-carga-manual";
import { RevisionDocumento } from "./revision-documento";
import { VisorRevision } from "./visor-revision";

const CLASE_CHIP_FILTRO =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:min-h-8";

function claseChipFiltro(activo: boolean): string {
  return cn(
    CLASE_CHIP_FILTRO,
    activo
      ? "border-primary/35 bg-secondary font-semibold text-primary"
      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
  );
}

function MenuAccionesDocumento({
  item,
  onCargaManual,
}: {
  item: ItemRevision;
  onCargaManual: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!abierto) {
      return;
    }

    function manejarClickFuera(event: PointerEvent) {
      const objetivo = event.target;
      if (
        objetivo instanceof Node &&
        !contenedorRef.current?.contains(objetivo)
      ) {
        setAbierto(false);
      }
    }

    function manejarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setAbierto(false);
        botonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", manejarClickFuera);
    document.addEventListener("keydown", manejarTecla);

    menuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]')
      ?.focus();

    return () => {
      document.removeEventListener("pointerdown", manejarClickFuera);
      document.removeEventListener("keydown", manejarTecla);
    };
  }, [abierto]);

  return (
    <div ref={contenedorRef} className="relative">
      <button
        ref={botonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={menuId}
        aria-label={`Más acciones para ${item.nombre}`}
        onClick={() => setAbierto((actual) => !actual)}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <MoreHorizontal aria-hidden="true" className="size-4" />
      </button>

      {abierto ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`Acciones para ${item.nombre}`}
          className="absolute top-full right-0 z-30 mt-1 w-64 rounded-lg border border-border bg-card p-1 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setAbierto(false);
              onCargaManual();
            }}
            className="w-full rounded-md px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:text-sm"
          >
            {item.documentoId
              ? "Reemplazar manualmente (excepción)"
              : "Carga manual (excepción)"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function FilaConArchivo({
  item,
  esAdmin,
  onVerArchivo,
  onCargaManual,
}: {
  item: ItemRevision;
  esAdmin: boolean;
  onVerArchivo: () => void;
  onCargaManual: () => void;
}) {
  const contenido = clasificarContenidoDocumento({
    mime: item.mime ?? "",
    nombreArchivo: item.nombreArchivo,
  });
  const nombreArchivo = item.nombreArchivo ?? "Archivo cargado";

  return (
    <li
      data-documento-codigo={item.codigo}
      className="space-y-2 rounded-lg border border-border bg-muted/30 p-3 sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <p className="font-medium">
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
            <p className="text-xs text-muted-foreground">{item.descripcion}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span
            data-testid="estado-documento"
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
              estadoDocumentoBadgeClasses[item.estado] ?? ""
            }`}
          >
            {estadoDocumentoLabels[item.estado] ?? item.estado}
          </span>
          {esAdmin ? (
            <MenuAccionesDocumento item={item} onCargaManual={onCargaManual} />
          ) : null}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-md border border-border bg-card p-2.5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground"
          aria-hidden="true"
        >
          {contenido === "imagen" ? (
            <FileImage className="size-4" />
          ) : (
            <FileText className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p
            className="truncate text-sm font-medium"
            title={nombreArchivo}
          >
            {nombreArchivo}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            <span className="sr-only">
              {contenido === "imagen" ? "Imagen" : "PDF"},{" "}
            </span>
            {formatFileSize(item.tamanoBytes)} ·{" "}
            {item.subidoAt ? formatDateTime(item.subidoAt) : "—"}
          </p>
        </div>
        {contenido === "pdf" ? (
          <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
            PDF
          </span>
        ) : null}
      </div>

      {item.notaRevision ? (
        <p
          data-testid="nota-revision"
          className="rounded-md border border-accent-foreground/20 bg-accent px-3 py-2 text-sm text-accent-foreground"
        >
          Nota: {item.notaRevision}
        </p>
      ) : null}

      {item.documentoId ? (
        <RevisionDocumento
          key={`${item.documentoId}-${item.estado}-${item.notaRevision ?? ""}`}
          documentoId={item.documentoId}
          estado={item.estado}
          notaRevision={item.notaRevision}
          urlFirmada={item.urlFirmada}
          onVerArchivo={onVerArchivo}
        />
      ) : null}
    </li>
  );
}

function FilaSinArchivo({
  item,
  esAdmin,
  onCargaManual,
}: {
  item: ItemRevision;
  esAdmin: boolean;
  onCargaManual: () => void;
}) {
  return (
    <li
      data-documento-codigo={item.codigo}
      className="flex items-center justify-between gap-2 rounded-md border border-border/70 px-3 py-2"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-muted-foreground">
          {item.nombre}
          {item.obligatorio ? (
            <span className="ml-1 text-destructive">*</span>
          ) : (
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[11px] font-normal text-muted-foreground">
              Opcional
            </span>
          )}
        </p>
        {item.descripcion ? (
          <p
            className="truncate text-[11px] text-muted-foreground/80"
            title={item.descripcion}
          >
            {item.descripcion}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <span
          data-testid="estado-documento"
          className="inline-flex rounded-full bg-status-neutral px-2 py-0.5 text-[11px] font-medium text-status-neutral-foreground"
        >
          Sin archivo
        </span>
        {esAdmin ? (
          <MenuAccionesDocumento item={item} onCargaManual={onCargaManual} />
        ) : null}
      </div>
    </li>
  );
}

export function DocumentosRevision({
  expedienteId,
  actores,
  esAdmin,
}: {
  expedienteId: string;
  actores: ActorRevision[];
  esAdmin: boolean;
}) {
  const router = useRouter();
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstadoRevision>("todos");
  const [filtroActor, setFiltroActor] =
    useState<FiltroActorRevision>("todos");
  const [viendoId, setViendoId] = useState<string | null>(null);
  const [cargaManual, setCargaManual] = useState<{
    actor: ActorRevision;
    item: ItemRevision;
  } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const actoresOrdenados = ordenarActoresRevision(actores);
  const itemsTodos = actoresOrdenados.flatMap((actor) => actor.items);
  const resumen = resumirRevision(itemsTodos);
  const itemsPorActor = filtrarItemsPorActor(actoresOrdenados, filtroActor);
  const conteos = contarRevision(itemsPorActor);
  const actoresVisibles = filtrarActoresRevision(
    actoresOrdenados,
    filtroEstado,
    filtroActor,
  );

  const documentosCargados = listaDocumentosCargados(actoresOrdenados);
  const indiceActual = viendoId
    ? documentosCargados.findIndex(
        (documento) => documento.item.id === viendoId,
      )
    : -1;
  const documentoActual =
    indiceActual >= 0 ? documentosCargados[indiceActual] : null;
  const indiceAnterior =
    indiceActual >= 0 ? indiceAnteriorRevision(indiceActual) : null;
  const indiceSiguiente =
    indiceActual >= 0
      ? indiceSiguienteRevision(
          documentosCargados.map((documento) => documento.item.estado),
          indiceActual,
        )
      : null;

  function verTodos() {
    setFiltroEstado("todos");
    setFiltroActor("todos");
  }

  return (
    <div className="space-y-6">
      <section
        aria-label="Resumen y filtros de documentos"
        className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-card"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium tabular-nums text-foreground">
              {textoResumenRevision(resumen)}
            </p>
            <span className="text-xs tabular-nums text-muted-foreground">
              {resumen.porcentajeObligatorios}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progreso de documentos obligatorios"
            aria-valuemin={0}
            aria-valuemax={Math.max(1, resumen.totalObligatorios)}
            aria-valuenow={resumen.obligatoriosCargados}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-300",
                resumen.completoYValidado
                  ? "bg-status-approved-foreground"
                  : resumen.porCorregir > 0
                    ? "bg-status-warning-foreground"
                    : "bg-primary",
              )}
              style={{ width: `${resumen.porcentajeObligatorios}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filtrar por estatus"
          >
            {FILTROS_ESTADO_REVISION.map((filtro) => (
              <button
                key={filtro.value}
                type="button"
                aria-pressed={filtroEstado === filtro.value}
                onClick={() => setFiltroEstado(filtro.value)}
                className={claseChipFiltro(filtroEstado === filtro.value)}
              >
                {filtro.label}
                <span className="tabular-nums opacity-80">
                  {conteos[filtro.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              id="filtro-actor-label"
              className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              Actor
            </span>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-labelledby="filtro-actor-label"
            >
              {FILTROS_ACTOR_REVISION.map((filtro) => (
                <button
                  key={filtro.value}
                  type="button"
                  aria-pressed={filtroActor === filtro.value}
                  onClick={() => setFiltroActor(filtro.value)}
                  className={claseChipFiltro(filtroActor === filtro.value)}
                >
                  {filtro.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {aviso ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-status-approved px-3 py-2 text-sm font-medium text-status-approved-foreground"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {aviso}
        </p>
      ) : null}

      {actoresVisibles.length === 0 ? (
        <section className="rounded-xl border border-border bg-card p-6 text-center shadow-card">
          <p className="text-sm font-medium text-foreground">
            Sin requisitos para este filtro
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            No hay documentos que coincidan con el filtro seleccionado.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={verTodos}
          >
            Ver todos
          </Button>
        </section>
      ) : (
        actoresVisibles.map((actor) => {
          const actorCompleto =
            actoresOrdenados.find((item) => item.id === actor.id) ?? actor;
          const resumenActor = resumirRevision(actorCompleto.items);

          return (
            <section
              key={actor.id}
              data-actor-rol={actor.rol}
              className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6"
              aria-labelledby={`docs-${actor.id}`}
            >
              <div className="space-y-1">
                <h2
                  id={`docs-${actor.id}`}
                  className="font-heading text-xl font-semibold"
                >
                  {rolActorLabels[actor.rol] ?? actor.rol} · {actor.nombre}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {tipoPersonaLabels[actor.tipoPersona] ?? actor.tipoPersona}
                  {actor.extranjero ? " · Extranjero" : ""}
                </p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {textoResumenRevision(resumenActor)}
                  {resumenActor.porCorregir > 0
                    ? ` · ${resumenActor.porCorregir} por corregir`
                    : ""}
                </p>
              </div>

              <ul className="space-y-3">
                {actor.items.map((item) =>
                  item.documentoId === null ? (
                    <FilaSinArchivo
                      key={item.id}
                      item={item}
                      esAdmin={esAdmin}
                      onCargaManual={() =>
                        setCargaManual({ actor, item })
                      }
                    />
                  ) : (
                    <FilaConArchivo
                      key={item.id}
                      item={item}
                      esAdmin={esAdmin}
                      onVerArchivo={() => setViendoId(item.id)}
                      onCargaManual={() =>
                        setCargaManual({ actor, item })
                      }
                    />
                  ),
                )}
              </ul>
            </section>
          );
        })
      )}

      {documentoActual ? (
        <VisorRevision
          documento={documentoActual}
          indice={indiceActual}
          total={documentosCargados.length}
          puedeAnterior={indiceAnterior !== null}
          puedeSiguiente={indiceSiguiente !== null}
          onAnterior={() => {
            if (indiceAnterior !== null) {
              setViendoId(
                documentosCargados[indiceAnterior].item.id,
              );
            }
          }}
          onSiguiente={() => {
            if (indiceSiguiente !== null) {
              setViendoId(
                documentosCargados[indiceSiguiente].item.id,
              );
            }
          }}
          onCerrar={() => setViendoId(null)}
        />
      ) : null}

      {cargaManual ? (
        <FormularioCargaManual
          expedienteId={expedienteId}
          actor={cargaManual.actor}
          item={cargaManual.item}
          onCerrar={() => setCargaManual(null)}
          onSubido={() => {
            setCargaManual(null);
            setAviso("Documento cargado manualmente.");
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}
