"use client";

import { cn } from "cn";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ExternalLink,
  FileImage,
  FileText,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  estadoDocumentoBadgeClasses,
  estadoDocumentoLabels,
} from "@/lib/documentos";
import { formatDateTime, formatFileSize } from "@/lib/format";
import {
  clasificarContenidoDocumento,
  pistaDocumentoPortal,
  porcentajeDocumentos,
  resumenDocumentosPortal,
  textoProgresoDocumentos,
  validarArchivoDocumento,
} from "@/lib/portal-captura";
import { subirDocumento } from "./actions";
import { DialogoPortal } from "./dialogo-portal";

export type DocumentoPortal = {
  id: string;
  nombreArchivo: string | null;
  mime: string;
  tamanoBytes: number;
  estado: string;
  notaRevision: string | null;
  subidoAt: string;
  urlFirmada: string | null;
};

export type ChecklistDocumentoPortal = {
  tipoId: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  obligatorio: boolean;
  permiteMultiples: boolean;
  documentos: DocumentoPortal[];
};

const ACCEPT_DOCUMENTOS =
  ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp";

type ReemplazoPendiente = {
  item: ChecklistDocumentoPortal;
  file: File;
  documento: DocumentoPortal | null;
};

type VistaPrevia = {
  item: ChecklistDocumentoPortal;
  documento: DocumentoPortal;
};

function ContenidoVistaPrevia({
  item,
  documento,
}: {
  item: ChecklistDocumentoPortal;
  documento: DocumentoPortal;
}) {
  const url = documento.urlFirmada;

  if (!url) {
    return (
      <p className="text-sm text-muted-foreground">
        El archivo no tiene una URL disponible en este momento.
      </p>
    );
  }

  const contenido = clasificarContenidoDocumento({
    mime: documento.mime,
    nombreArchivo: documento.nombreArchivo,
  });
  const nombre = documento.nombreArchivo ?? item.nombre;

  return (
    <div className="space-y-3">
      {contenido === "pdf" ? (
        <iframe
          src={url}
          title={`Vista previa de ${nombre}`}
          className="h-[60vh] w-full rounded-lg border border-border bg-muted sm:h-[65vh]"
        />
      ) : contenido === "imagen" ? (
        <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-lg border border-border bg-muted p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`Vista previa de ${nombre}`}
            className="max-h-[60vh] w-auto max-w-full rounded object-contain"
          />
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          No se puede mostrar una vista previa de este archivo. Puedes abrirlo
          en una pestaña nueva.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
          Abrir en pestaña nueva
        </a>
      </div>
    </div>
  );
}

export function DocumentosActor({
  token,
  items,
  puedeReemplazar,
}: {
  token: string;
  items: ChecklistDocumentoPortal[];
  puedeReemplazar: boolean;
}) {
  const router = useRouter();
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string | null>>({});
  const [exitos, setExitos] = useState<Record<string, boolean>>({});
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [reemplazoPendiente, setReemplazoPendiente] =
    useState<ReemplazoPendiente | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<VistaPrevia | null>(null);
  const inputsRef = useRef<Map<string, HTMLInputElement>>(new Map());
  const objetivoReemplazoRef = useRef<string | null>(null);

  const resumen = resumenDocumentosPortal(items);
  const porcentaje = porcentajeDocumentos(resumen);
  const ocupado = subiendo !== null;

  async function subir(
    item: ChecklistDocumentoPortal,
    files: File[],
    documentoId: string | null,
  ) {
    setSubiendo(item.tipoId);
    setErrores((prev) => ({ ...prev, [item.tipoId]: null }));
    setExitos((prev) => ({ ...prev, [item.tipoId]: false }));
    setReemplazoPendiente(null);

    const erroresArchivos: string[] = [];
    let subidos = 0;

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("archivo", file);
        const result = await subirDocumento(
          token,
          item.tipoId,
          formData,
          documentoId,
        );

        if (!result.ok) {
          erroresArchivos.push(
            files.length > 1 ? `${file.name}: ${result.error}` : result.error,
          );
          continue;
        }

        subidos += 1;
      } catch {
        erroresArchivos.push(
          files.length > 1
            ? `${file.name}: No se pudo subir el archivo. Intenta de nuevo.`
            : "No se pudo subir el archivo. Intenta de nuevo.",
        );
      }
    }

    if (subidos > 0) {
      setExitos((prev) => ({ ...prev, [item.tipoId]: true }));
      router.refresh();
    }

    if (erroresArchivos.length > 0) {
      setErrores((prev) => ({
        ...prev,
        [item.tipoId]: erroresArchivos.join(" "),
      }));
    }

    setSubiendo(null);
  }

  function seleccionarArchivos(
    item: ChecklistDocumentoPortal,
    files: File[],
    documentoId: string | null,
  ) {
    if (files.length === 0) {
      return;
    }

    const erroresValidacion: string[] = [];

    for (const file of files) {
      const errorValidacion = validarArchivoDocumento({
        name: file.name,
        type: file.type,
        size: file.size,
      });

      if (errorValidacion) {
        erroresValidacion.push(
          files.length > 1 ? `${file.name}: ${errorValidacion}` : errorValidacion,
        );
      }
    }

    if (erroresValidacion.length > 0) {
      setErrores((prev) => ({
        ...prev,
        [item.tipoId]: erroresValidacion.join(" "),
      }));
      setExitos((prev) => ({ ...prev, [item.tipoId]: false }));
      return;
    }

    setErrores((prev) => ({ ...prev, [item.tipoId]: null }));
    setExitos((prev) => ({ ...prev, [item.tipoId]: false }));

    if (
      documentoId !== null ||
      (!item.permiteMultiples && item.documentos.length > 0)
    ) {
      const documento =
        item.documentos.find((actual) => actual.id === documentoId) ??
        item.documentos[0] ??
        null;
      setReemplazoPendiente({ item, file: files[0], documento });
      return;
    }

    void subir(item, files, documentoId);
  }

  function handleArchivo(
    event: ChangeEvent<HTMLInputElement>,
    item: ChecklistDocumentoPortal,
  ) {
    const files = Array.from(event.target.files ?? []);
    const documentoId = objetivoReemplazoRef.current;
    objetivoReemplazoRef.current = null;
    event.target.value = "";

    if (files.length === 0) {
      return;
    }

    if (!item.permiteMultiples) {
      seleccionarArchivos(item, files.slice(0, 1), documentoId);
      return;
    }

    seleccionarArchivos(item, files, documentoId);
  }

  function abrirSelector(
    item: ChecklistDocumentoPortal,
    documento: DocumentoPortal | null = null,
  ) {
    if (ocupado) {
      return;
    }

    objetivoReemplazoRef.current = documento?.id ?? null;
    inputsRef.current.get(item.tipoId)?.click();
  }

  function manejarDragOver(
    event: DragEvent<HTMLDivElement>,
    item: ChecklistDocumentoPortal,
  ) {
    if (!puedeReemplazar || ocupado) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";

    if (arrastrando !== item.tipoId) {
      setArrastrando(item.tipoId);
    }
  }

  function manejarDragLeave(
    event: DragEvent<HTMLDivElement>,
    item: ChecklistDocumentoPortal,
  ) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setArrastrando((prev) => (prev === item.tipoId ? null : prev));
    }
  }

  function manejarDrop(
    event: DragEvent<HTMLDivElement>,
    item: ChecklistDocumentoPortal,
  ) {
    event.preventDefault();
    setArrastrando(null);

    if (!puedeReemplazar || ocupado) {
      return;
    }

    const files = Array.from(event.dataTransfer.files ?? []);

    if (files.length > 0) {
      seleccionarArchivos(
        item,
        item.permiteMultiples ? files : files.slice(0, 1),
        null,
      );
    }
  }

  return (
    <section
      id="documentos"
      className="scroll-mt-24 space-y-4 rounded-xl border bg-card p-4 shadow-card sm:scroll-mt-28 sm:p-6"
    >
      <div className="space-y-2">
        <h2 className="font-heading text-xl font-semibold">Documentos</h2>
        <p className="text-sm text-muted-foreground">
          Formatos permitidos: PDF, JPG, PNG o WEBP · Máx. 10 MB por archivo.
        </p>
        {resumen.totalObligatorios > 0 ? (
          <div className="space-y-1.5" data-testid="progreso-documentos">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
              <span>{textoProgresoDocumentos(resumen)}</span>
              {resumen.porCorregir > 0 ? (
                <span className="rounded-full bg-status-warning px-2 py-0.5 text-[11px] font-medium text-status-warning-foreground">
                  {resumen.porCorregir} por corregir
                </span>
              ) : null}
            </div>
            <div
              role="progressbar"
              aria-label="Documentos obligatorios cargados"
              aria-valuemin={0}
              aria-valuemax={resumen.totalObligatorios}
              aria-valuenow={resumen.cargados}
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-300",
                  resumen.porCorregir > 0
                    ? "bg-status-warning-foreground"
                    : "bg-primary",
                )}
                style={{ width: `${porcentaje}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No tienes documentos obligatorios por cargar.
          </p>
        )}
        {puedeReemplazar ? (
          <p className="text-xs text-muted-foreground">
            Puedes reemplazar un documento antes de la aprobación final.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            El expediente está aprobado; ya no se pueden reemplazar documentos.
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No tienes documentos por cargar.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const pista = pistaDocumentoPortal(item.codigo);
            const estado =
              item.documentos.length === 0
                ? "pendiente"
                : item.documentos.some(
                      (documento) => documento.estado === "por_corregir",
                    )
                  ? "por_corregir"
                  : item.documentos.every(
                        (documento) => documento.estado === "validado",
                      )
                    ? "validado"
                    : item.documentos.some(
                          (documento) => documento.estado === "recibido",
                        )
                      ? "recibido"
                      : item.documentos[0].estado;
            const mostrarZonaCarga =
              puedeReemplazar &&
              (item.permiteMultiples || item.documentos.length === 0);

            return (
              <li
                key={item.tipoId}
                data-documento-codigo={item.codigo}
                className="space-y-3 rounded-lg border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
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
                      <p className="text-xs text-muted-foreground">
                        {item.descripcion}
                      </p>
                    ) : null}
                    {pista ? (
                      <p className="text-xs text-muted-foreground">{pista}</p>
                    ) : null}
                  </div>
                  <span
                    data-testid="estado-documento"
                    className={cn(
                      "inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
                      estadoDocumentoBadgeClasses[estado] ?? "",
                    )}
                  >
                    {estadoDocumentoLabels[estado] ?? estado}
                  </span>
                </div>

                {item.documentos.length > 0 ? (
                  <ul className="space-y-2 text-sm">
                    {item.documentos.map((documento) => {
                      const contenido = clasificarContenidoDocumento({
                        mime: documento.mime,
                        nombreArchivo: documento.nombreArchivo,
                      });

                      return (
                        <li key={documento.id} className="space-y-2">
                          <div className="flex items-start gap-3 rounded-md border border-border bg-card p-3">
                            <span
                              className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground"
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
                                title={
                                  documento.nombreArchivo ??
                                  "Archivo cargado"
                                }
                              >
                                {documento.nombreArchivo ??
                                  "Archivo cargado"}
                              </p>
                              <p className="text-xs text-muted-foreground tabular-nums">
                                {formatFileSize(documento.tamanoBytes)} ·{" "}
                                {formatDateTime(documento.subidoAt)}
                              </p>
                            </div>
                            {contenido === "pdf" ? (
                              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                                PDF
                              </span>
                            ) : null}
                          </div>
                          {documento.notaRevision &&
                          documento.estado === "por_corregir" ? (
                            <p
                              data-testid="nota-revision"
                              className="rounded-md border border-accent-foreground/20 bg-accent px-3 py-2 text-sm text-accent-foreground"
                            >
                              Revisión: {documento.notaRevision}
                            </p>
                          ) : null}
                          <div className="flex flex-wrap items-center gap-2">
                            {documento.urlFirmada ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={ocupado}
                                onClick={() =>
                                  setVistaPrevia({ item, documento })
                                }
                              >
                                <Eye className="size-3.5" aria-hidden="true" />
                                Ver archivo
                              </Button>
                            ) : null}
                            {puedeReemplazar ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={ocupado}
                                onClick={() => abrirSelector(item, documento)}
                              >
                                <RefreshCw
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Reemplazar archivo
                              </Button>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}

                {puedeReemplazar ? (
                  <input
                    ref={(elemento) => {
                      if (elemento) {
                        inputsRef.current.set(item.tipoId, elemento);
                      } else {
                        inputsRef.current.delete(item.tipoId);
                      }
                    }}
                    id={`archivo_${item.codigo}`}
                    type="file"
                    accept={ACCEPT_DOCUMENTOS}
                    multiple={item.permiteMultiples}
                    className="sr-only"
                    tabIndex={-1}
                    aria-label={
                      item.permiteMultiples
                        ? `Seleccionar archivos para ${item.nombre}`
                        : `Seleccionar archivo para ${item.nombre}`
                    }
                    disabled={ocupado}
                    onChange={(event) => handleArchivo(event, item)}
                  />
                ) : null}

                {mostrarZonaCarga ? (
                  <div
                    onDragEnter={(event) => {
                      if (!ocupado) {
                        event.preventDefault();
                      }
                    }}
                    onDragOver={(event) => manejarDragOver(event, item)}
                    onDragLeave={(event) => manejarDragLeave(event, item)}
                    onDrop={(event) => manejarDrop(event, item)}
                  >
                    <button
                      type="button"
                      onClick={() => abrirSelector(item)}
                      disabled={ocupado}
                      className={cn(
                        "flex min-h-28 w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-input/70 bg-card px-4 py-5 text-center transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                        arrastrando === item.tipoId &&
                          "border-primary bg-secondary ring-2 ring-primary/30",
                      )}
                    >
                      {subiendo === item.tipoId ? (
                        <Loader2
                          className="size-5 animate-spin text-primary"
                          aria-hidden="true"
                        />
                      ) : (
                        <Upload
                          className="size-5 text-primary"
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-sm font-medium">
                        {subiendo === item.tipoId
                          ? "Subiendo…"
                          : item.permiteMultiples
                            ? item.documentos.length > 0
                              ? "Arrastra más archivos aquí o haz clic para agregarlos"
                              : "Arrastra tus archivos aquí o haz clic para seleccionarlos"
                            : "Arrastra tu archivo aquí o haz clic para seleccionarlo"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.permiteMultiples
                          ? "PDF, JPG, PNG o WEBP (máx. 10 MB cada uno). Puedes seleccionar varios archivos a la vez."
                          : "PDF, JPG, PNG o WEBP (máx. 10 MB). Puedes tomarlo con la cámara o elegirlo de tu galería."}
                      </span>
                    </button>
                  </div>
                ) : null}

                {subiendo === item.tipoId ? (
                  <div className="space-y-1.5" role="status" aria-live="polite">
                    <div className="flex items-center gap-2 text-xs font-medium text-primary">
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Subiendo…
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Subiendo archivo"
                      aria-valuetext="Subiendo…"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                    >
                      <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
                    </div>
                  </div>
                ) : null}

                {exitos[item.tipoId] && subiendo !== item.tipoId ? (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-xs font-medium text-status-approved-foreground"
                  >
                    <CheckCircle2
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Archivo cargado correctamente.
                  </p>
                ) : null}

                {errores[item.tipoId] ? (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs font-medium text-destructive"
                  >
                    <AlertCircle
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errores[item.tipoId]}</span>
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <DialogoPortal
        abierto={reemplazoPendiente !== null}
        titulo="¿Reemplazar el archivo actual?"
        descripcion={
          reemplazoPendiente
            ? `Se reemplazará "${reemplazoPendiente.documento?.nombreArchivo ?? "el archivo actual"}" por "${reemplazoPendiente.file.name}".`
            : undefined
        }
        onCerrar={() => setReemplazoPendiente(null)}
        pendiente={ocupado}
      >
        {reemplazoPendiente ? (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              data-autofocus="true"
              disabled={ocupado}
              onClick={() => setReemplazoPendiente(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="default"
              disabled={ocupado}
              onClick={() => {
                void subir(
                  reemplazoPendiente.item,
                  [reemplazoPendiente.file],
                  reemplazoPendiente.documento?.id ?? null,
                );
              }}
            >
              Reemplazar
            </Button>
          </div>
        ) : null}
      </DialogoPortal>

      <DialogoPortal
        abierto={vistaPrevia !== null}
        titulo={
          vistaPrevia
            ? (vistaPrevia.documento.nombreArchivo ?? vistaPrevia.item.nombre)
            : "Vista previa"
        }
        descripcion={
          vistaPrevia
            ? `${vistaPrevia.item.nombre} · ${formatFileSize(vistaPrevia.documento.tamanoBytes)}`
            : undefined
        }
        onCerrar={() => setVistaPrevia(null)}
        tamano="lg"
      >
        {vistaPrevia ? (
          <ContenidoVistaPrevia
            item={vistaPrevia.item}
            documento={vistaPrevia.documento}
          />
        ) : null}
      </DialogoPortal>
    </section>
  );
}
