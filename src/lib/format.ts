export const tipoInmuebleLabels: Record<string, string> = {
  habitacional: "Habitacional",
  comercial: "Comercial",
};

export const tipoPolizaLabels: Record<string, string> = {
  basica: "Básica",
  plus: "Plus",
};

export const rolActorLabels: Record<string, string> = {
  arrendador: "Arrendador",
  inquilino: "Inquilino",
  fiador: "Fiador",
};

export const rolTitulos: Record<string, string> = {
  arrendador: "Arrendador (propietario)",
  inquilino: "Inquilino (arrendatario)",
  fiador: "Fiador u obligado solidario",
};

export const tipoPersonaLabels: Record<string, string> = {
  fisica: "Persona física",
  moral: "Persona moral",
};

export const estatusLabels: Record<string, string> = {
  recibiendo_informacion: "Recibiendo información",
  en_revision: "En revisión",
  completo_por_aprobar: "Completo, por aprobar",
  listo_para_investigacion: "Listo para investigación",
  en_investigacion: "En investigación",
  aprobado: "Aprobado",
  observado: "Observado",
};

export const estatusBadgeClasses: Record<string, string> = {
  recibiendo_informacion: "bg-status-neutral text-status-neutral-foreground",
  en_revision: "bg-status-warning text-status-warning-foreground",
  completo_por_aprobar: "bg-status-info text-status-info-foreground",
  listo_para_investigacion:
    "bg-status-progress text-status-progress-foreground",
  en_investigacion: "bg-status-progress text-status-progress-foreground",
  aprobado: "bg-status-success text-status-success-foreground",
  observado: "bg-status-danger text-status-danger-foreground",
};

export type EstatusContractual =
  | "incompleta"
  | "en_investigacion"
  | "aprobada"
  | "rechazada";

export const estatusContractualLabels: Record<EstatusContractual, string> = {
  incompleta: "Incompleta",
  en_investigacion: "En investigación",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

export const estatusContractualBadgeClasses: Record<
  EstatusContractual,
  string
> = {
  incompleta: "bg-status-neutral text-status-neutral-foreground",
  en_investigacion: "bg-status-progress text-status-progress-foreground",
  aprobada: "bg-status-approved text-status-approved-foreground",
  rechazada: "bg-status-danger text-status-danger-foreground",
};

export const estatusDotClasses: Record<string, string> = {
  recibiendo_informacion: "bg-status-neutral-foreground",
  en_revision: "bg-status-warning-foreground",
  completo_por_aprobar: "bg-status-info-foreground",
  listo_para_investigacion: "bg-status-progress-foreground",
  en_investigacion: "bg-status-progress-foreground",
  aprobado: "bg-status-approved-foreground",
  observado: "bg-status-danger-foreground",
};

export const ESTATUS_CONTRACTUALES: Array<{
  value: EstatusContractual;
  label: string;
}> = [
  { value: "incompleta", label: "Incompleta" },
  { value: "en_investigacion", label: "En investigación" },
  { value: "aprobada", label: "Aprobada" },
  { value: "rechazada", label: "Rechazada" },
];

export function obtenerEstatusContractual(
  estatusInterno: string,
): EstatusContractual {
  if (estatusInterno === "en_investigacion") {
    return "en_investigacion";
  }
  if (estatusInterno === "aprobado") {
    return "aprobada";
  }
  if (estatusInterno === "observado") {
    return "rechazada";
  }
  return "incompleta";
}

export function formatCurrency(
  value: number | string | null | undefined,
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const amount = typeof value === "number" ? value : Number(value);

  if (Number.isNaN(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount);
}

export function formatDateOnly(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const [year, month, day] = value.slice(0, 10).split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) {
    return "—";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  }).format(date);
}
