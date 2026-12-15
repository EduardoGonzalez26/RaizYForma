import type { ProgresoEstatus } from "@/lib/progreso-expediente";
import { cn } from "cn";

const CLASES_NODO: Record<string, string> = {
  completada: "border-primary bg-primary text-primary-foreground",
  activa: "border-primary bg-card text-primary",
  pendiente: "border-border bg-muted text-muted-foreground",
  excepcion:
    "border-status-danger-foreground/40 bg-status-danger text-status-danger-foreground",
};

const CLASES_LABEL: Record<string, string> = {
  completada: "text-foreground",
  activa: "font-semibold text-primary",
  pendiente: "text-muted-foreground",
  excepcion: "font-semibold text-status-danger-foreground",
};

const ESTADO_ACCESIBLE: Record<string, string> = {
  completada: "completada",
  activa: "etapa actual",
  pendiente: "pendiente",
  excepcion: "excepción actual",
};

export function StepperExpediente({ progreso }: { progreso: ProgresoEstatus }) {
  return (
    <ol
      className="flex flex-col lg:grid lg:grid-cols-6"
      aria-label="Etapas del expediente"
    >
      {progreso.fases.map((fase, index) => {
        const esActual =
          fase.estado === "activa" || fase.estado === "excepcion";
        const tramo = progreso.tramos[index] ?? null;
        const haySiguiente = index < progreso.fases.length - 1;

        return (
          <li
            key={fase.estatus}
            aria-current={esActual ? "step" : undefined}
            className="relative flex gap-3 pb-5 last:pb-0 lg:block lg:pb-0 lg:text-center"
          >
            {tramo && haySiguiente ? (
              <span
                aria-hidden="true"
                className="absolute top-[38px] bottom-0 left-[17px] w-[1.5px] overflow-hidden bg-border lg:hidden"
              >
                {tramo !== "pendiente" ? (
                  <span
                    className={cn(
                      "block h-full w-full",
                      tramo === "completado"
                        ? "trazo-completado-vertical bg-primary"
                        : "bg-status-danger-foreground/40",
                    )}
                  />
                ) : null}
              </span>
            ) : null}

            <span
              className={cn(
                "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-heading text-sm font-semibold tabular-nums lg:mx-auto",
                CLASES_NODO[fase.estado],
              )}
            >
              {fase.estado === "activa" ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full ring-4 ring-primary/15 motion-safe:animate-pulse"
                />
              ) : null}
              {fase.estado === "excepcion" ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full ring-4 ring-status-danger-foreground/20"
                />
              ) : null}
              <span className="relative">{fase.numero}</span>
            </span>

            <div className="min-w-0 pt-1 lg:mt-2.5 lg:px-1.5 lg:pt-0">
              <p className={cn("text-sm leading-snug", CLASES_LABEL[fase.estado])}>
                {fase.label}
              </p>
              <span className="sr-only"> — {ESTADO_ACCESIBLE[fase.estado]}</span>
            </div>

            {tramo && haySiguiente ? (
              <span
                aria-hidden="true"
                className="absolute top-[17px] right-[calc(-50%+22px)] left-[calc(50%+22px)] hidden h-[1.5px] overflow-hidden bg-border lg:block"
              >
                {tramo !== "pendiente" ? (
                  <span
                    className={cn(
                      "block h-full w-full origin-left",
                      tramo === "completado"
                        ? "trazo-completado bg-primary"
                        : "bg-status-danger-foreground/40",
                    )}
                  />
                ) : null}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
