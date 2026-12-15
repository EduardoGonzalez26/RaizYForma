"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { construirMensajeWhatsApp } from "@/lib/enlaces-shared";
import { formatDateTime, rolActorLabels } from "@/lib/format";
import { parseExpedienteFormData } from "@/lib/validations/expediente";
import { crearExpediente, marcarEnviadoPorWhatsApp } from "../actions";
import {
  CREAR_EXPEDIENTE_INICIAL,
  type EnlaceCreado,
} from "../types";

const actores = [
  { key: "arrendador", titulo: "Arrendador (propietario)" },
  { key: "inquilino", titulo: "Inquilino (arrendatario)" },
  { key: "fiador", titulo: "Fiador u obligado solidario" },
] as const;

type AsesorOption = { nombre: string };

function EnlaceCreadoCard({
  enlace,
  folio,
}: {
  enlace: EnlaceCreado;
  folio: string;
}) {
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace.url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setError("No se pudo copiar. Selecciona el enlace y cópialo manualmente.");
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    construirMensajeWhatsApp({
      nombre: enlace.nombre,
      folio,
      url: enlace.url,
    }),
  )}`;

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-medium">
          {rolActorLabels[enlace.rol] ?? enlace.rol} · {enlace.nombre}
        </p>
        <p className="text-xs text-muted-foreground">
          Vence {formatDateTime(enlace.expiraAt)}
        </p>
      </div>

      <p
        className={`text-xs ${
          enlace.emailEnviado ? "text-primary" : "text-accent-foreground"
        }`}
      >
        {enlace.emailEnviado
          ? `Correo enviado a ${enlace.correo}.`
          : `No se pudo enviar el correo a ${enlace.correo}${
              enlace.emailError ? `: ${enlace.emailError}` : ""
            }. Puedes compartir el enlace manualmente.`}
      </p>

      <Input
        readOnly
        value={enlace.url}
        aria-label={`Enlace de captura para ${enlace.rol}`}
        onFocus={(event) => event.currentTarget.select()}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={copiar}
        >
          {copiado ? "Copiado" : "Copiar enlace"}
        </Button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
          onClick={() => {
            if (enlace.id) {
              void marcarEnviadoPorWhatsApp(enlace.id);
            }
          }}
        >
          Compartir por WhatsApp
        </a>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
}

export function ExpedienteForm({ asesores }: { asesores: AsesorOption[] }) {
  const [state, formAction, isPending] = useActionState(
    crearExpediente,
    CREAR_EXPEDIENTE_INICIAL,
  );
  const [clientError, setClientError] = useState<string | null>(null);
  const [tieneAsesor, setTieneAsesor] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const result = parseExpedienteFormData(new FormData(event.currentTarget));

    if (!result.success) {
      event.preventDefault();
      setClientError(
        result.error.issues[0]?.message ?? "Revisa los datos del formulario.",
      );
      return;
    }

    setClientError(null);
  }

  if (state.status === "success") {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-primary/20 bg-secondary p-4">
          <p className="font-medium text-primary">Expediente creado</p>
          <p className="text-sm text-secondary-foreground">
            Folio <span className="font-medium">{state.folio}</span>. Los
            enlaces personales ya están generados.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-xl font-semibold">
            Enlaces de captura
          </h2>
          <p className="text-sm text-muted-foreground">
            Por seguridad, estos enlaces solo se muestran ahora. Si se pierden,
            genera uno nuevo desde el expediente.
          </p>
        </div>

        <ul className="space-y-3">
          {state.enlaces.map((enlace) => (
            <EnlaceCreadoCard
              key={enlace.rol}
              enlace={enlace}
              folio={state.folio}
            />
          ))}
        </ul>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={() => {
              // Navegación completa para descartar los tokens del DOM:
              // Cache Components conserva la ruta anterior oculta en Activity.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.assign(`/panel/expedientes/${state.expedienteId}`);
            }}
          >
            Ver expediente
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.assign("/panel/expedientes");
            }}
          >
            Ir a expedientes
          </Button>
        </div>
      </div>
    );
  }

  const error =
    clientError ?? (state.status === "error" ? state.error : null);

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-8">
      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-semibold">
            Datos del expediente
          </h2>
          <p className="text-sm text-muted-foreground">
            Datos generales de la póliza y del inmueble.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="tipo_inmueble">Tipo de inmueble</Label>
            <Select
              id="tipo_inmueble"
              name="tipo_inmueble"
              defaultValue="habitacional"
              disabled={isPending}
              required
            >
              <option value="habitacional">Habitacional</option>
              <option value="comercial">Comercial</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo_poliza">Tipo de póliza</Label>
            <Select
              id="tipo_poliza"
              name="tipo_poliza"
              defaultValue="basica"
              disabled={isPending}
              required
            >
              <option value="basica">Básica</option>
              <option value="plus">Plus</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duracion_meses">Duración (meses)</Label>
            <Input
              id="duracion_meses"
              name="duracion_meses"
              type="number"
              min={1}
              max={240}
              defaultValue={12}
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fecha_inicio">Fecha de inicio</Label>
            <Input
              id="fecha_inicio"
              name="fecha_inicio"
              type="date"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fecha_terminacion">Fecha de terminación</Label>
            <Input
              id="fecha_terminacion"
              name="fecha_terminacion"
              type="date"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fecha_firma">Fecha de firma</Label>
            <Input
              id="fecha_firma"
              name="fecha_firma"
              type="date"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="periodo_gracia_dias">
              Periodo de gracia (días)
            </Label>
            <Input
              id="periodo_gracia_dias"
              name="periodo_gracia_dias"
              type="number"
              min={0}
              max={365}
              defaultValue={0}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monto_renta">Monto de renta mensual (MXN)</Label>
            <MoneyInput
              id="monto_renta"
              name="monto_renta"
              placeholder="Opcional"
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              Si capturas la renta mensual y una fecha de inicio en 2027, se
              calcula el monto de la póliza con el tabulador por rango (sin
              IVA).
            </p>
          </div>

          <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
            <input
              id="tiene_asesor"
              type="checkbox"
              checked={tieneAsesor}
              onChange={(event) => setTieneAsesor(event.target.checked)}
              disabled={isPending}
              className="size-5 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            />
            <Label htmlFor="tiene_asesor">¿El expediente tiene asesor?</Label>
          </div>

          {tieneAsesor ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="asesor_nombre">Nombre del asesor</Label>
                <Input
                  id="asesor_nombre"
                  name="asesor_nombre"
                  list="asesores-lista"
                  placeholder="Nombre del asesor"
                  autoComplete="off"
                  required
                  disabled={isPending}
                />
                <datalist id="asesores-lista">
                  {asesores.map((asesor, index) => (
                    <option
                      key={`${asesor.nombre}-${index}`}
                      value={asesor.nombre}
                    />
                  ))}
                </datalist>
              </div>

              <div className="space-y-2">
                <Label htmlFor="asesor_celular">Celular del asesor</Label>
                <Input
                  id="asesor_celular"
                  name="asesor_celular"
                  type="tel"
                  maxLength={30}
                  disabled={isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="asesor_correo">Correo del asesor</Label>
                <Input
                  id="asesor_correo"
                  name="asesor_correo"
                  type="email"
                  maxLength={200}
                  disabled={isPending}
                />
              </div>
            </>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="notas">Notas</Label>
          <Textarea
            id="notas"
            name="notas"
            rows={3}
            maxLength={2000}
            placeholder="Opcional"
            disabled={isPending}
          />
        </div>
      </section>

      {actores.map((actor) => (
        <fieldset
          key={actor.key}
          data-actor={actor.key}
          className="space-y-4 rounded-xl border bg-card p-4 shadow-card sm:p-6"
        >
          <legend className="px-1 font-heading text-xl font-semibold">
            {actor.titulo}
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`${actor.key}_tipo_persona`}>
                Tipo de persona
              </Label>
              <Select
                id={`${actor.key}_tipo_persona`}
                name={`${actor.key}_tipo_persona`}
                defaultValue="fisica"
                disabled={isPending}
                required
              >
                <option value="fisica">Persona física</option>
                <option value="moral">Persona moral</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${actor.key}_nombre`}>
                Nombre completo o razón social
              </Label>
              <Input
                id={`${actor.key}_nombre`}
                name={`${actor.key}_nombre`}
                required
                maxLength={200}
                autoComplete="off"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${actor.key}_celular`}>Celular</Label>
              <Input
                id={`${actor.key}_celular`}
                name={`${actor.key}_celular`}
                type="tel"
                maxLength={30}
                autoComplete="off"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${actor.key}_correo`}>
                Correo electrónico
              </Label>
              <Input
                id={`${actor.key}_correo`}
                name={`${actor.key}_correo`}
                type="email"
                required
                maxLength={200}
                autoComplete="off"
                disabled={isPending}
              />
            </div>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/panel/expedientes"
          className={buttonVariants({ variant: "outline" })}
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Creando expediente…"
            : "Crear expediente y generar enlaces"}
        </Button>
      </div>
    </form>
  );
}
