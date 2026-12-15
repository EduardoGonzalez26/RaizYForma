export type FaseEstatus =
  | "recibiendo_informacion"
  | "en_revision"
  | "completo_por_aprobar"
  | "listo_para_investigacion"
  | "en_investigacion"
  | "aprobado";

export const FASES_EXPEDIENTE: ReadonlyArray<{
  numero: string;
  estatus: FaseEstatus;
  label: string;
}> = [
  {
    numero: "01",
    estatus: "recibiendo_informacion",
    label: "Recibiendo información",
  },
  { numero: "02", estatus: "en_revision", label: "En revisión" },
  {
    numero: "03",
    estatus: "completo_por_aprobar",
    label: "Completo, por aprobar",
  },
  {
    numero: "04",
    estatus: "listo_para_investigacion",
    label: "Listo para investigación",
  },
  { numero: "05", estatus: "en_investigacion", label: "En investigación" },
  { numero: "06", estatus: "aprobado", label: "Aprobado" },
];

export const MENSAJES_POR_ESTATUS: Record<string, string> = {
  recibiendo_informacion:
    "El expediente avanza automáticamente a “En revisión” cuando los actores empiezan a enviar información.",
  en_revision:
    "El expediente pasa automáticamente a “Completo, por aprobar” cuando los tres actores aceptan el aviso y cargan todos los documentos obligatorios.",
  completo_por_aprobar:
    "El checklist está completo. Revisa la información y aprueba el expediente para enviarlo a investigación.",
  listo_para_investigacion:
    "El expediente está aprobado por Raíz y Forma. Márcalo en investigación cuando lo envíes al proveedor.",
  en_investigacion:
    "Registra el resultado de la investigación: aprobado u observado.",
  observado:
    "Si el actor corrige lo observado, reabre la revisión para continuar el flujo.",
  aprobado: "El expediente está aprobado. No hay acciones pendientes.",
};

export type EstadoFaseProgreso =
  | "completada"
  | "activa"
  | "pendiente"
  | "excepcion";

export type TramoProgreso = "completado" | "pendiente" | "excepcion";

export type FaseProgreso = {
  numero: string;
  estatus: string;
  label: string;
  estado: EstadoFaseProgreso;
};

export type ProgresoEstatus = {
  estatus: string;
  esExcepcion: boolean;
  faseActiva: number;
  mensaje: string;
  fases: FaseProgreso[];
  tramos: TramoProgreso[];
};

export function mensajePorEstatus(estatus: string): string {
  return MENSAJES_POR_ESTATUS[estatus] ?? "";
}

export function obtenerProgresoEstatus(estatus: string): ProgresoEstatus {
  const esExcepcion = estatus === "observado";
  const indiceLineal = FASES_EXPEDIENTE.findIndex(
    (fase) => fase.estatus === estatus,
  );
  const reconocido = esExcepcion || indiceLineal >= 0;
  const faseActiva = esExcepcion
    ? FASES_EXPEDIENTE.length - 1
    : reconocido
      ? indiceLineal
      : 0;

  const fases = FASES_EXPEDIENTE.map((fase, index): FaseProgreso => {
    if (esExcepcion && index === FASES_EXPEDIENTE.length - 1) {
      return { ...fase, label: "Observado", estado: "excepcion" };
    }

    const estado: EstadoFaseProgreso =
      index < faseActiva
        ? "completada"
        : index === faseActiva
          ? "activa"
          : "pendiente";

    return { ...fase, estado };
  });

  const tramos = FASES_EXPEDIENTE.slice(0, -1).map(
    (_, index): TramoProgreso => {
      const destino = fases[index + 1];

      if (!destino) {
        return "pendiente";
      }

      if (destino.estado === "excepcion") {
        return "excepcion";
      }

      if (destino.estado === "completada" || destino.estado === "activa") {
        return "completado";
      }

      return "pendiente";
    },
  );

  return {
    estatus,
    esExcepcion,
    faseActiva,
    mensaje: mensajePorEstatus(estatus),
    fases,
    tramos,
  };
}
