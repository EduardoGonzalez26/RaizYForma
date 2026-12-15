"use client";

import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  estadoDocumentoBadgeClasses,
  estadoDocumentoLabels,
} from "@/lib/documentos";
import { MAX_DOCUMENTO_BYTES } from "@/lib/documentos-archivo";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { subirDocumento } from "./actions";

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
  documento: DocumentoPortal | null;
};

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

  async function subir(item: ChecklistDocumentoPortal, file: File) {
    if (file.size > MAX_DOCUMENTO_BYTES) {
      setErrores((prev) => ({
        ...prev,
        [item.tipoId]: "El archivo supera el límite de 10 MB.",
      }));
      return;
    }

    setSubiendo(item.tipoId);
    setErrores((prev) => ({ ...prev, [item.tipoId]: null }));

    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const result = await subirDocumento(token, item.tipoId, formData);

      if (!result.ok) {
        setErrores((prev) => ({ ...prev, [item.tipoId]: result.error }));
        return;
      }

      router.refresh();
    } catch {
      setErrores((prev) => ({
        ...prev,
        [item.tipoId]: "No se pudo subir el archivo. Intenta de nuevo.",
      }));
    } finally {
      setSubiendo(null);
    }
  }

  function handleArchivo(
    event: ChangeEvent<HTMLInputElement>,
    item: ChecklistDocumentoPortal,
  ) {
    const file = event.target.files?.[0];
    const input = event.currentTarget;

    if (!file) {
      return;
    }

    void subir(item, file).finally(() => {
      input.value = "";
    });
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">Documentos</h2>
        <p className="text-sm text-muted-foreground">
          Formatos permitidos: PDF, JPG, PNG o WEBP. Tamaño máximo: 10 MB.
        </p>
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
            const documento = item.documento;
            const estado = documento?.estado ?? "pendiente";

            return (
              <li
                key={item.tipoId}
                data-documento-codigo={item.codigo}
                className="space-y-3 rounded-lg border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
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
                    {[
                      "comprobante_ingresos",
                      "estados_cuenta_empresa",
                    ].includes(item.codigo) ? (
                      <p className="text-xs text-muted-foreground">
                        Sube un solo archivo con todos los recibos y estados de
                        cuenta. Si tienes varios PDFs, únelos primero en{" "}
                        <a
                          href="https://www.ilovepdf.com/merge_pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 hover:text-foreground"
                        >
                          iLovePDF
                        </a>
                        .
                      </p>
                    ) : null}
                  </div>
                  <span
                    data-testid="estado-documento"
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                      estadoDocumentoBadgeClasses[estado] ?? "",
                    )}
                  >
                    {estadoDocumentoLabels[estado] ?? estado}
                  </span>
                </div>

                {documento ? (
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      {documento.nombreArchivo ?? "Archivo cargado"} ·{" "}
                      {formatFileSize(documento.tamanoBytes)} ·{" "}
                      {formatDateTime(documento.subidoAt)}
                    </p>
                    {documento.notaRevision &&
                    documento.estado === "por_corregir" ? (
                      <p
                        data-testid="nota-revision"
                        className="rounded-md border border-accent-foreground/20 bg-accent px-3 py-2 text-sm text-accent-foreground"
                      >
                        Revisión: {documento.notaRevision}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  {documento?.urlFirmada ? (
                    <a
                      href={documento.urlFirmada}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      Ver archivo
                    </a>
                  ) : null}
                  {puedeReemplazar ? (
                    <>
                      <input
                        id={`archivo_${item.codigo}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={subiendo !== null}
                        onChange={(event) => handleArchivo(event, item)}
                      />
                      <label
                        htmlFor={`archivo_${item.codigo}`}
                        className={cn(
                          buttonVariants({
                            variant: documento ? "outline" : "default",
                            size: "sm",
                          }),
                          "cursor-pointer",
                          subiendo !== null
                            ? "pointer-events-none opacity-50"
                            : "",
                        )}
                      >
                        {subiendo === item.tipoId
                          ? "Subiendo…"
                          : documento
                            ? "Reemplazar archivo"
                            : "Subir archivo"}
                      </label>
                    </>
                  ) : null}
                </div>

                {errores[item.tipoId] ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errores[item.tipoId]}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
