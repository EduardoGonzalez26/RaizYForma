"use client";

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
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailEstado, setEmailEstado] = useState<{
    enviado: boolean;
    error: string | null;
  } | null>(null);

  async function handleGenerar() {
    setError(null);
    setEmailEstado(null);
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
    }
  }

  async function handleEnviarCorreo() {
    setError(null);
    setEmailEstado(null);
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

  async function handleRevocar() {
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
    }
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
        <div className="space-y-2">
          <Input
            readOnly
            value={enlaceGenerado.url}
            aria-label="Enlace de captura"
            onFocus={(event) => event.currentTarget.select()}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopiar}
            >
              {copiado ? "Copiado" : "Copiar enlace"}
            </Button>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
                onClick={() => {
                  if (enlaceGenerado.id) {
                    void marcarEnviadoPorWhatsApp(enlaceGenerado.id);
                  }
                }}
              >
                Compartir por WhatsApp
              </a>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Por seguridad, el enlace solo se muestra ahora. Si se pierde,
            genera uno nuevo.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handleEnviarCorreo}
          disabled={pendiente !== null}
        >
          {pendiente === "correo"
            ? "Enviando…"
            : vigente
              ? "Reenviar por correo"
              : "Enviar por correo"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGenerar}
          disabled={pendiente !== null}
        >
          {pendiente === "generar"
            ? "Generando…"
            : vigente
              ? "Regenerar enlace"
              : "Generar enlace"}
        </Button>
        {vigente ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleRevocar}
            disabled={pendiente !== null}
          >
            {pendiente === "revocar" ? "Revocando…" : "Revocar enlace"}
          </Button>
        ) : null}
      </div>

      {emailEstado ? (
        <p
          className={
            emailEstado.enviado
              ? "text-xs text-primary"
              : "text-xs text-accent-foreground"
          }
        >
          {emailEstado.enviado
            ? `Correo enviado a ${actorCorreo ?? "el actor"}.`
            : `No se pudo enviar el correo${
                emailEstado.error ? `: ${emailEstado.error}` : ""
              }. Puedes compartir el enlace manualmente.`}
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
