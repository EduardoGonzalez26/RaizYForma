"use client";

import { AlertCircle, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

async function mensajeErrorRespuesta(respuesta: Response): Promise<string> {
  if (respuesta.status === 401) {
    return "Tu sesión expiró. Vuelve a iniciar sesión.";
  }

  if (respuesta.status === 403) {
    return "No tienes permisos para descargar el paquete.";
  }

  try {
    const body: unknown = await respuesta.json();
    if (
      body &&
      typeof body === "object" &&
      "error" in body &&
      typeof (body as { error?: unknown }).error === "string"
    ) {
      return (body as { error: string }).error;
    }
  } catch {
    // La respuesta de error no es JSON.
  }

  return "No se pudo generar el paquete. Intenta de nuevo.";
}

export function DescargarPaqueteBoton({
  expedienteId,
  folio,
}: {
  expedienteId: string;
  folio: string;
}) {
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function descargar() {
    if (generando) {
      return;
    }

    setGenerando(true);
    setError(null);

    try {
      const respuesta = await fetch(
        `/panel/expedientes/${expedienteId}/paquete/descargar`,
        { method: "GET", cache: "no-store" },
      );

      if (!respuesta.ok) {
        setError(await mensajeErrorRespuesta(respuesta));
        return;
      }

      const blob = await respuesta.blob();
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = `paquete-${folio}.zip`;
      enlace.rel = "noopener";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(
        "No se pudo generar el paquete. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setGenerando(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        onClick={descargar}
        disabled={generando}
        aria-busy={generando}
      >
        {generando ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        {generando ? "Generando paquete ZIP..." : "Descargar paquete ZIP"}
      </Button>

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-xs text-destructive sm:text-sm"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
