import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  aplicaDocumento,
  estadoDocumentoBadgeClasses,
  estadoDocumentoLabels,
} from "@/lib/documentos";
import {
  formatDateTime,
  formatFileSize,
  rolActorLabels,
  tipoPersonaLabels,
} from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { RevisionDocumento } from "./revision-documento";

export const instant = false;

export const metadata: Metadata = {
  title: "Documentos — Raíz y Forma",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DocumentosExpedientePage({ params }: Props) {
  const { id } = await params;

  if (!UUID_RE.test(id)) {
    notFound();
  }

  await io();

  const supabase = await createClient();

  const { data: expediente } = await supabase
    .from("expedientes")
    .select("id, folio, estatus")
    .eq("id", id)
    .maybeSingle();

  if (!expediente) {
    notFound();
  }

  const { data: actores } = await supabase
    .from("actores")
    .select("id, rol, tipo_persona, nombre, extranjero")
    .eq("expediente_id", id);

  const { data: tiposDocumento } = await supabase
    .from("tipos_documento")
    .select(
      "id, codigo, nombre, descripcion, roles_aplicables, tipos_persona_aplicables, obligatorio, requiere_extranjero, activo, orden",
    )
    .eq("activo", true)
    .order("orden", { ascending: true });

  const actorIds = (actores ?? []).map((actor) => actor.id);

  const documentos =
    actorIds.length > 0
      ? ((await supabase
          .from("documentos")
          .select(
            "id, actor_id, tipo_documento_id, archivo_path, mime, tamano_bytes, nombre_archivo, estado, nota_revision, created_at, updated_at",
          )
          .in("actor_id", actorIds)).data ?? [])
      : [];

  const admin = createAdminClient();
  const documentosConUrl = await Promise.all(
    documentos.map(async (documento) => {
      const { data: firma } = await admin.storage
        .from("documentos")
        .createSignedUrl(documento.archivo_path, 900);

      return { ...documento, urlFirmada: firma?.signedUrl ?? null };
    }),
  );

  const rolOrden: Record<string, number> = {
    arrendador: 0,
    inquilino: 1,
    fiador: 2,
  };

  const actoresOrdenados = [...(actores ?? [])].sort(
    (a, b) => (rolOrden[a.rol] ?? 99) - (rolOrden[b.rol] ?? 99),
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href={`/panel/expedientes/${id}`}
          className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          ← {expediente.folio}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Documentos
            </h1>
            <p className="text-sm text-muted-foreground">
              Checklist, carga y revisión por actor.
            </p>
          </div>
          <Link
            href={`/panel/expedientes/${id}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Volver al expediente
          </Link>
        </div>
      </div>

      {actoresOrdenados.map((actor) => {
        const checklist = (tiposDocumento ?? [])
          .filter((tipo) => aplicaDocumento(tipo, actor))
          .map((tipo) => ({
            tipo,
            documento:
              documentosConUrl.find(
                (documento) =>
                  documento.actor_id === actor.id &&
                  documento.tipo_documento_id === tipo.id,
              ) ?? null,
          }));

        const obligatorios = checklist.filter((item) => item.tipo.obligatorio);
        const cargados = obligatorios.filter(
          (item) => item.documento !== null,
        ).length;
        const validados = checklist.filter(
          (item) => item.documento?.estado === "validado",
        ).length;
        const porCorregir = checklist.filter(
          (item) => item.documento?.estado === "por_corregir",
        ).length;

        return (
          <section
            key={actor.id}
            data-actor-rol={actor.rol}
            className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6"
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
                {tipoPersonaLabels[actor.tipo_persona] ?? actor.tipo_persona}
                {actor.extranjero ? " · Extranjero" : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {cargados} de {obligatorios.length} obligatorios cargados ·{" "}
                {validados} validados
                {porCorregir > 0 ? ` · ${porCorregir} por corregir` : ""}
              </p>
            </div>

            {checklist.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sin documentos aplicables para este actor.
              </p>
            ) : (
              <ul className="space-y-3">
                {checklist.map(({ tipo, documento }) => {
                  const estado = documento?.estado ?? "pendiente";

                  return (
                    <li
                      key={tipo.id}
                      data-documento-codigo={tipo.codigo}
                      className="space-y-3 rounded-lg border bg-muted/30 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="font-medium">
                            {tipo.nombre}
                            {tipo.obligatorio ? (
                              <span className="ml-1 text-destructive">*</span>
                            ) : (
                              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                                Opcional
                              </span>
                            )}
                          </p>
                          {tipo.descripcion ? (
                            <p className="text-xs text-muted-foreground">
                              {tipo.descripcion}
                            </p>
                          ) : null}
                        </div>
                        <span
                          data-testid="estado-documento"
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            documento
                              ? (estadoDocumentoBadgeClasses[estado] ?? "")
                              : "bg-status-neutral text-status-neutral-foreground"
                          }`}
                        >
                          {documento
                            ? (estadoDocumentoLabels[estado] ?? estado)
                            : "Sin archivo"}
                        </span>
                      </div>

                      {documento ? (
                        <div className="space-y-2 text-sm">
                          <p className="text-muted-foreground">
                            {documento.nombre_archivo ?? "Archivo cargado"} ·{" "}
                            {formatFileSize(documento.tamano_bytes)} ·{" "}
                            {formatDateTime(
                              documento.updated_at ?? documento.created_at,
                            )}
                          </p>
                          {documento.nota_revision ? (
                            <p
                              data-testid="nota-revision"
                              className="rounded-md border border-accent-foreground/20 bg-accent px-3 py-2 text-sm text-accent-foreground"
                            >
                              Nota: {documento.nota_revision}
                            </p>
                          ) : null}
                          <RevisionDocumento
                            key={`${documento.id}-${documento.estado}-${documento.nota_revision ?? ""}`}
                            documentoId={documento.id}
                            estado={documento.estado}
                            notaRevision={documento.nota_revision}
                            urlFirmada={documento.urlFirmada}
                          />
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Pendiente de carga por el actor.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
