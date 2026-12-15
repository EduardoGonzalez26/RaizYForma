import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  estatusContractualBadgeClasses,
  estatusContractualLabels,
  estatusLabels,
  obtenerEstatusContractual,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Paquete — Raíz y Forma",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PaqueteExpedientePage({ params }: Props) {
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
    .select("id")
    .eq("expediente_id", id);

  const actorIds = (actores ?? []).map((actor) => actor.id);

  const documentos =
    actorIds.length > 0
      ? ((await supabase
          .from("documentos")
          .select("id")
          .in("actor_id", actorIds)).data ?? [])
      : [];

  const contractual = obtenerEstatusContractual(expediente.estatus);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/panel/expedientes/${id}`}
          className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          ← {expediente.folio}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Paquete de investigación
          </h1>
          <span
            data-testid="estatus-contractual"
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${estatusContractualBadgeClasses[contractual]}`}
          >
            {estatusContractualLabels[contractual]}
          </span>
          <span className="text-xs text-muted-foreground">
            Interno: {estatusLabels[expediente.estatus] ?? expediente.estatus}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Se genera al momento de la descarga con los datos y documentos
          vigentes del expediente.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6">
        <h2 className="font-heading text-xl font-semibold">
          Contenido del paquete
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>
            <strong>ficha.pdf</strong>: resumen del expediente, actores, datos
            capturados, documentos e historial.
          </li>
          <li>
            <strong>datos.json</strong>: datos estructurados del expediente,
            actores y documentos.
          </li>
          <li>
            <strong>historial_estatus.json</strong>: movimientos de estatus del
            expediente.
          </li>
          <li>
            <strong>documentos/</strong>: archivos vigentes cargados por los
            actores ({documentos.length}{" "}
            {documentos.length === 1 ? "archivo" : "archivos"}).
          </li>
        </ul>
        <p className="text-xs text-muted-foreground">
          Los documentos pendientes o sin archivo se listan en la ficha y en
          datos.json, pero no se incluyen como archivos.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={`/panel/expedientes/${id}/paquete/descargar`}
            className={buttonVariants()}
            download
          >
            Descargar paquete ZIP
          </a>
          <Link
            href={`/panel/expedientes/${id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Volver al expediente
          </Link>
        </div>
      </section>
    </div>
  );
}
