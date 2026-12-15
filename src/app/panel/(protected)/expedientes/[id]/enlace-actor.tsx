"use client";

import {
  Ban,
  Check,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  RotateCw,
} from "lucide-react";
import { cn } from "cn";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { construirMensajeWhatsApp } from "@/lib/enlaces-shared";
import { formatDateTime } from "@/lib/format";
import {
  enviarEnlacePorCorreo,
  generarEnlace,
  marcarEnviadoPorWhatsApp,
  revocarEnlace,
} from "../actions";
import type {
  EnlaceActivo,
  EnlaceGenerado,
  EstadoEnlace,
} from "../types";
import { AlertaErrorCorreo } from "./alerta-error-correo";
import { DialogoConfirmacion } from "./dialogo-confirmacion";

type Props = {
  actorId: string;
  actorNombre: string;
  actorCorreo: string | null;
  expedienteFolio: string;
  enlaceActivo: EnlaceActivo | null;
  estadoEnlace: EstadoEnlace;
};

export function EnlaceActor({
  actorId,
  actorNombre,
  actorCorreo,
  expedienteFolio,
  enlaceActivo,
  estadoEnlace,
}: Props) {
  const [enlaceGenerado, setEnlaceGenerado] =
    useState<EnlaceGenerado | null>(null);
  const [vigente, setVigente] = useState<EnlaceActivo | null>(enlaceActivo);
  const [estado, setEstado] = useState<EstadoEnlace>(estadoEnlace);
  const [pendiente, setPendiente] = useState<
    "generar" | "revocar" | "correo" | null
  >(null);
  const [confirmacion, setConfirmacion] = useState<
    "regenerar" | "revocar" | null
  >(null);
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailEstado, setEmailEstado] = useState<{
    enviado: boolean;
    error: string | null;
  } | null>(null);

  async function handleGenerar(cerrarDialogo = false) {
    setError(null);
    setEmailEstado(null);
    setEnlaceGenerado(null);
    setCopiado(false);
    setPendiente("generar");

    try {
      const result = await generarEnlace(actorId);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setEnlaceGenerado(result.enlace);
      setVigente({
        id: result.enlace.id,
        expiraAt: result.enlace.expiraAt,
        lastUsedAt: null,
      });
      setEstado("activo");
      setCopiado(false);
    } catch {
      setError("No se pudo generar el enlace.");
    } finally {
      setPendiente(null);

      if (cerrarDialogo) {
        setConfirmacion(null);
      }
    }
  }

  async function handleEnviarCorreo() {
    setError(null);
    setEmailEstado(null);
    setEnlaceGenerado(null);
    setCopiado(false);
    setPendiente("correo");

    try {
      const result = await enviarEnlacePorCorreo(actorId);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setEnlaceGenerado(result.enlace);
      setVigente({
        id: result.enlace.id,
        expiraAt: result.enlace.expiraAt,
        lastUsedAt: null,
      });
      setEstado("activo");
      setCopiado(false);
      setEmailEstado(result.email);
    } catch {
      setError("No se pudo enviar el correo.");
    } finally {
      setPendiente(null);
    }
  }

  async function handleRevocar(cerrarDialogo = false) {
    setError(null);
    setEmailEstado(null);
    setPendiente("revocar");

    try {
      const result = await revocarEnlace(actorId);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setEnlaceGenerado(null);
      setVigente(null);
      setEstado("revocado");
      setCopiado(false);
    } catch {
      setError("No se pudo revocar el enlace.");
    } finally {
      setPendiente(null);

      if (cerrarDialogo) {
        setConfirmacion(null);
      }
    }
  }

  function solicitarGenerar() {
    setError(null);

    if (vigente) {
      setConfirmacion("regenerar");
      return;
    }

    void handleGenerar();
  }

  function solicitarRevocar() {
    setError(null);
    setConfirmacion("revocar");
  }

  async function handleCopiar() {
    if (!enlaceGenerado) {
      return;
    }

    try {
      await navigator.clipboard.writeText(enlaceGenerado.url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setError("No se pudo copiar. Selecciona el enlace y cópialo manualmente.");
    }
  }

  const whatsappUrl = enlaceGenerado
    ? `https://wa.me/?text=${encodeURIComponent(
        construirMensajeWhatsApp({
          nombre: actorNombre,
          folio: expedienteFolio,
          url: enlaceGenerado.url,
        }),
      )}`
    : null;

  const esRegenerar = confirmacion === "regenerar";
  const dialogoPendiente =
    pendiente === (esRegenerar ? "generar" : "revocar");

  return (
    <div className="mt-auto space-y-3 border-t pt-4">
      <p className="text-xs text-muted-foreground">
        {vigente
          ? `Enlace activo hasta ${formatDateTime(vigente.expiraAt)}.`
          : estado === "revocado"
            ? "El último enlace fue revocado."
            : estado === "expirado"
              ? "El último enlace expiró."
              : "Sin enlace generado."}
      </p>

      {enlaceGenerado ? (
        <div className="space-y-2 rounded-lg border border-status-warning-foreground/20 bg-status-warning p-3 text-status-warning-foreground">
          <p className="text-xs font-medium">Enlace de captura listo</p>
          <Input
            readOnly
            value={enlaceGenerado.url}
            aria-label="Enlace de captura"
            onFocus={(event) => event.currentTarget.select()}
            className="bg-card text-foreground"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopiar}
              className="bg-card"
            >
              {copiado ? (
                <>
                  <Check aria-hidden="true" className="size-3.5" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="size-3.5" />
                  Copiar enlace
                </>
              )}
            </Button>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "bg-card",
                )}
                onClick={() => {
                  if (enlaceGenerado.id) {
                    void marcarEnviadoPorWhatsApp(enlaceGenerado.id);
                  }
                }}
              >
                <MessageCircle aria-hidden="true" className="size-3.5" />
                Compartir por WhatsApp
              </a>
            ) : null}
          </div>
          <p className="text-xs">
            Por seguridad, el enlace solo se muestra ahora. Si se pierde,
            genera uno nuevo.
          </p>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleEnviarCorreo}
            disabled={pendiente !== null}
          >
            {pendiente === "correo" ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="size-3.5 animate-spin motion-reduce:animate-none"
                />
                Enviando…
              </>
            ) : (
              <>
                <Mail aria-hidden="true" className="size-3.5" />
                {vigente ? "Reenviar por correo" : "Enviar por correo"}
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={solicitarGenerar}
            disabled={pendiente !== null}
          >
            {pendiente === "generar" ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="size-3.5 animate-spin motion-reduce:animate-none"
                />
                Generando…
              </>
            ) : (
              <>
                <RotateCw aria-hidden="true" className="size-3.5" />
                {vigente ? "Regenerar enlace" : "Generar enlace"}
              </>
            )}
          </Button>
        </div>

        {vigente ? (
          <div className="border-t border-border pt-3">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={solicitarRevocar}
              disabled={pendiente !== null}
            >
              {pendiente === "revocar" ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-3.5 animate-spin motion-reduce:animate-none"
                  />
                  Revocando…
                </>
              ) : (
                <>
                  <Ban aria-hidden="true" className="size-3.5" />
                  Revocar enlace
                </>
              )}
            </Button>
          </div>
        ) : null}
      </div>

      {emailEstado ? (
        emailEstado.enviado ? (
          <p role="status" className="text-xs text-primary">
            Correo enviado a {actorCorreo ?? "el actor"}.
          </p>
        ) : (
          <AlertaErrorCorreo
            roleAlert
            error={emailEstado.error}
            nota="Puedes compartir el enlace manualmente."
          />
        )
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-status-danger-foreground/20 bg-status-danger px-3 py-2 text-xs text-status-danger-foreground"
        >
          {error}
        </p>
      ) : null}

      <DialogoConfirmacion
        abierto={confirmacion !== null}
        titulo={
          esRegenerar ? "¿Regenerar el enlace?" : "¿Revocar el enlace?"
        }
        descripcion={
          esRegenerar
            ? "El enlace activo dejará de funcionar inmediatamente. Se generará un enlace nuevo que solo se mostrará en ese momento."
            : "El enlace activo dejará de funcionar inmediatamente y el actor no podrá continuar con su captura hasta que se genere uno nuevo."
        }
        textoConfirmar={
          esRegenerar
            ? pendiente === "generar"
              ? "Generando…"
              : "Confirmar"
            : pendiente === "revocar"
              ? "Revocando…"
              : "Confirmar"
        }
        pendiente={dialogoPendiente}
        destructivo={!esRegenerar}
        onConfirmar={() => {
          if (esRegenerar) {
            void handleGenerar(true);
          } else {
            void handleRevocar(true);
          }
        }}
        onCancelar={() => setConfirmacion(null)}
      />
    </div>
  );
}
