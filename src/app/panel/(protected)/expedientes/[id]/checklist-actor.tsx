import { CheckCircle2, Circle } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { ProgresoActor } from "@/lib/progreso-actores";

function textoDocumentos(progreso: ProgresoActor): string {
  const { total, listos, porCorregir } = progreso.documentos;

  if (total === 0) {
    return "Documentos obligatorios: sin documentos aplicables";
  }

  let texto = `Documentos obligatorios: ${listos}/${total} listos`;

  if (porCorregir > 0) {
    texto += ` · ${porCorregir} por corregir`;
  }

  return texto;
}

export function ChecklistActor({ progreso }: { progreso: ProgresoActor }) {
  const items = [
    {
      key: "aviso",
      completado: progreso.hitos.aviso,
      texto: progreso.avisoAceptadoAt
        ? `Aviso de privacidad: aceptado el ${formatDateTime(progreso.avisoAceptadoAt)}`
        : "Aviso de privacidad: pendiente",
    },
    {
      key: "datos",
      completado: progreso.hitos.datos,
      texto: progreso.hitos.datos
        ? "Datos de captura: capturados"
        : "Datos de captura: pendientes",
    },
    {
      key: "documentos",
      completado: progreso.hitos.documentos,
      texto: textoDocumentos(progreso),
    },
  ];

  return (
    <ul className="space-y-1.5 text-xs">
      {items.map((item) => (
        <li key={item.key} className="flex items-start gap-2">
          {item.completado ? (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
          ) : (
            <Circle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground/60"
            />
          )}
          <span
            className={
              item.completado ? "text-foreground" : "text-muted-foreground"
            }
          >
            {item.texto}
          </span>
        </li>
      ))}
    </ul>
  );
}
