import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  estatusBadgeClasses,
  estatusContractualBadgeClasses,
  estatusContractualLabels,
  estatusLabels,
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  obtenerEstatusContractual,
  rolActorLabels,
  tipoInmuebleLabels,
  tipoPersonaLabels,
  tipoPolizaLabels,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { EnlaceActivo, EstadoEnlace } from "../types";
import { EnlaceActor } from "./enlace-actor";
import { EstatusAcciones } from "./estatus-acciones";
import { NotasExpediente } from "./notas-expediente";

export const instant = false;

export const metadata: Metadata = {
  title: "Expediente — Raíz y Forma",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ExpedientePage({ params }: Props) {
  const { id } = await params;

  if (!UUID_RE.test(id)) {
    notFound();
  }

  // La vigencia de los enlaces se evalúa con la hora de la base de datos en request time.
  await io();

  const supabase = await createClient();

  const { data: ahoraDb } = await supabase.rpc("ahora");
  const ahora = ahoraDb
    ? new Date(ahoraDb).getTime()
    : Number.MAX_SAFE_INTEGER;

  const { data: expediente } = await supabase
    .from("expedientes")
    .select(
      "id, folio, tipo_inmueble, tipo_poliza, duracion_meses, fecha_inicio, fecha_terminacion, fecha_firma, periodo_gracia_dias, monto_renta, monto_poliza, estatus, notas, created_at, asesor:asesores(id, nombre, celular, correo)",
    )
    .eq("id", id)
    .maybeSingle();

  if (!expediente) {
    notFound();
  }

  const { data: actores } = await supabase
    .from("actores")
    .select(
      "id, rol, tipo_persona, nombre, celular, correo, extranjero, aviso_privacidad_aceptado_at, enlaces_captura(id, expira_at, revoked_at, last_used_at, canal, sent_at, created_at), notificaciones(id, canal, estado, destinatario, error, sent_at, created_at)",
    )
    .eq("expediente_id", id);

  const rolOrden: Record<string, number> = {
    arrendador: 0,
    inquilino: 1,
    fiador: 2,
  };

  const actoresOrdenados = [...(actores ?? [])].sort(
    (a, b) => (rolOrden[a.rol] ?? 99) - (rolOrden[b.rol] ?? 99),
  );

  const { data: historial } = await supabase
    .from("historial_estatus")
    .select("id, estatus_anterior, estatus_nuevo, nota, user_id, created_at")
    .eq("expediente_id", id)
    .order("created_at", { ascending: false })
    .limit(50);

  const userIds = Array.from(
    new Set(
      (historial ?? [])
        .map((movimiento) => movimiento.user_id)
        .filter((userId): userId is string => Boolean(userId)),
    ),
  );

  let nombresUsuarios: Record<string, string> = {};

  if (userIds.length > 0) {
    const { data: perfiles } = await supabase
      .from("profiles")
      .select("user_id, nombre")
      .in("user_id", userIds);

    nombresUsuarios = Object.fromEntries(
      (perfiles ?? []).map((perfil) => [perfil.user_id, perfil.nombre]),
    );
  }

  const contractual = obtenerEstatusContractual(expediente.estatus);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href="/panel/expedientes"
          className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          ← Expedientes
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              {expediente.folio}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="estatus-contractual"
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${estatusContractualBadgeClasses[contractual]}`}
              >
                {estatusContractualLabels[contractual]}
              </span>
              <span
                data-testid="estatus-interno"
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                  estatusBadgeClasses[expediente.estatus] ?? ""
                }`}
              >
                Interno: {estatusLabels[expediente.estatus] ?? expediente.estatus}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/panel/expedientes/${expediente.id}/documentos`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Revisar documentos
            </Link>
            <Link
              href={`/panel/expedientes/${expediente.id}/paquete`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Paquete
            </Link>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Creado {formatDateTime(expediente.created_at)}
        </p>
      </div>

      <EstatusAcciones
        expedienteId={expediente.id}
        estatus={expediente.estatus}
      />

      <section
        className="rounded-xl border bg-card p-4 shadow-card sm:p-6"
        aria-labelledby="datos-expediente"
      >
        <h2
          id="datos-expediente"
          className="font-heading text-xl font-semibold"
        >
          Datos del expediente
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Dato
            label="Tipo de inmueble"
            valor={
              tipoInmuebleLabels[expediente.tipo_inmueble] ??
              expediente.tipo_inmueble
            }
          />
          <Dato
            label="Tipo de póliza"
            valor={
              tipoPolizaLabels[expediente.tipo_poliza] ?? expediente.tipo_poliza
            }
          />
          <Dato label="Duración" valor={`${expediente.duracion_meses} meses`} />
          <Dato
            label="Periodo de gracia"
            valor={`${expediente.periodo_gracia_dias} días`}
          />
          <Dato
            label="Renta mensual (MXN)"
            valor={formatCurrency(expediente.monto_renta)}
          />
          <Dato
            label="Monto de póliza (sin IVA)"
            valor={formatCurrency(expediente.monto_poliza)}
          />
          <Dato
            label="Fecha de inicio"
            valor={formatDateOnly(expediente.fecha_inicio)}
          />
          <Dato
            label="Fecha de terminación"
            valor={formatDateOnly(expediente.fecha_terminacion)}
          />
          <Dato
            label="Fecha de firma"
            valor={formatDateOnly(expediente.fecha_firma)}
          />
          <Dato label="Asesor" valor={expediente.asesor?.nombre ?? "—"} />
        </dl>
      </section>

      <NotasExpediente
        expedienteId={expediente.id}
        notas={expediente.notas ?? ""}
      />

      <section className="space-y-4" aria-labelledby="actores-expediente">
        <div className="space-y-1">
          <h2
            id="actores-expediente"
            className="font-heading text-xl font-semibold"
          >
            Actores y enlaces
          </h2>
          <p className="text-sm text-muted-foreground">
            Cada actor tiene un enlace personal. Al generar uno nuevo, el
            anterior queda revocado.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {actoresOrdenados.map((actor) => {
            const enlaces = [...(actor.enlaces_captura ?? [])].sort(
              (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime(),
            );
            const ultimo = enlaces[0] ?? null;

            const correos = [...(actor.notificaciones ?? [])]
              .filter((notificacion) => notificacion.canal === "correo")
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime(),
              );
            const ultimoCorreo = correos[0] ?? null;

            let estadoEnlace: EstadoEnlace = "ninguno";
            let enlaceActivo: EnlaceActivo | null = null;

            if (ultimo) {
              if (ultimo.revoked_at) {
                estadoEnlace = "revocado";
              } else if (new Date(ultimo.expira_at).getTime() <= ahora) {
                estadoEnlace = "expirado";
              } else {
                estadoEnlace = "activo";
                enlaceActivo = {
                  id: ultimo.id,
                  expiraAt: ultimo.expira_at,
                  lastUsedAt: ultimo.last_used_at,
                };
              }
            }

            return (
              <section
                key={actor.id}
                data-actor-rol={actor.rol}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-card"
                aria-labelledby={`actor-${actor.id}`}
              >
                <div className="space-y-1">
                  <h3
                    id={`actor-${actor.id}`}
                    className="font-heading text-xl font-semibold"
                  >
                    {rolActorLabels[actor.rol] ?? actor.rol}
                  </h3>
                  <p className="text-sm font-medium">{actor.nombre}</p>
                  <p className="text-xs text-muted-foreground">
                    {tipoPersonaLabels[actor.tipo_persona] ??
                      actor.tipo_persona}
                    {actor.extranjero ? " · Extranjero" : ""}
                  </p>
                </div>

                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Celular</dt>
                    <dd>{actor.celular || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Correo</dt>
                    <dd className="break-all text-right">
                      {actor.correo || "—"}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-muted-foreground">
                  {actor.aviso_privacidad_aceptado_at
                    ? `Aviso de privacidad aceptado el ${formatDateTime(
                        actor.aviso_privacidad_aceptado_at,
                      )}.`
                    : "Aviso de privacidad pendiente."}
                </p>

                <p className="text-xs text-muted-foreground">
                  {ultimoCorreo
                    ? ultimoCorreo.estado === "enviada"
                      ? `Último correo enviado el ${formatDateTime(
                          ultimoCorreo.sent_at ?? ultimoCorreo.created_at,
                        )}.`
                      : `Último correo falló: ${
                          ultimoCorreo.error ?? "error desconocido"
                        }.`
                    : "Sin correos enviados."}
                </p>

                <EnlaceActor
                  actorId={actor.id}
                  actorNombre={actor.nombre}
                  actorCorreo={actor.correo}
                  expedienteFolio={expediente.folio}
                  enlaceActivo={enlaceActivo}
                  estadoEnlace={estadoEnlace}
                />
              </section>
            );
          })}
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="historial-expediente">
        <div className="space-y-1">
          <h2
            id="historial-expediente"
            className="font-heading text-xl font-semibold"
          >
            Historial de estatus
          </h2>
          <p className="text-sm text-muted-foreground">
            Cambios automáticos y manuales del expediente.
          </p>
        </div>

        {!historial || historial.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Sin movimientos registrados.
          </p>
        ) : (
          <ol className="space-y-3">
            {historial.map((movimiento) => (
              <li
                key={movimiento.id}
                className="rounded-xl border bg-card p-4 text-sm shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    {movimiento.estatus_anterior
                      ? `${
                          estatusLabels[movimiento.estatus_anterior] ??
                          movimiento.estatus_anterior
                        } → ${
                          estatusLabels[movimiento.estatus_nuevo] ??
                          movimiento.estatus_nuevo
                        }`
                      : (estatusLabels[movimiento.estatus_nuevo] ??
                        movimiento.estatus_nuevo)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(movimiento.created_at)}
                  </p>
                </div>
                {movimiento.nota ? (
                  <p className="mt-1 text-muted-foreground">
                    {movimiento.nota}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-muted-foreground">
                  {movimiento.user_id
                    ? (nombresUsuarios[movimiento.user_id] ?? "Personal")
                    : "Sistema"}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm font-medium">{valor}</dd>
    </div>
  );
}
