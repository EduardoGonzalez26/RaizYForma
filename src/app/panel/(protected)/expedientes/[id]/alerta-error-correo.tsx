import { resumirErrorCorreo } from "@/lib/correo-errores";

export function AlertaErrorCorreo({
  error,
  titulo,
  nota,
  roleAlert = false,
}: {
  error: string | null | undefined;
  titulo?: string;
  nota?: string;
  roleAlert?: boolean;
}) {
  const { resumen, detalle } = resumirErrorCorreo(error);

  return (
    <div
      role={roleAlert ? "alert" : undefined}
      className="space-y-1 rounded-md border border-status-danger-foreground/20 bg-status-danger px-3 py-2 text-xs text-status-danger-foreground"
    >
      {titulo ? <p className="font-medium">{titulo}</p> : null}
      <p>{resumen}</p>
      {nota ? <p className="text-status-danger-foreground/90">{nota}</p> : null}
      {detalle ? (
        <details className="pt-0.5">
          <summary className="cursor-pointer rounded-sm text-[11px] font-medium underline underline-offset-2 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Ver detalle técnico
          </summary>
          <p className="mt-1 max-h-24 overflow-auto font-mono text-[11px] leading-snug break-words whitespace-pre-wrap text-status-danger-foreground/90">
            {detalle}
          </p>
        </details>
      ) : null}
    </div>
  );
}
