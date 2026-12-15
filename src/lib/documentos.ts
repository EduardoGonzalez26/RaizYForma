export type TipoDocumentoAplicable = {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  roles_aplicables: string[];
  tipos_persona_aplicables: string[];
  obligatorio: boolean;
  requiere_extranjero: boolean;
  activo: boolean;
  orden: number;
};

export type ActorAplicabilidad = {
  rol: string;
  tipo_persona: string;
  extranjero: boolean;
};

export function aplicaDocumento(
  tipo: TipoDocumentoAplicable,
  actor: ActorAplicabilidad,
): boolean {
  if (!tipo.activo) {
    return false;
  }

  if (!tipo.roles_aplicables.includes(actor.rol)) {
    return false;
  }

  if (!tipo.tipos_persona_aplicables.includes(actor.tipo_persona)) {
    return false;
  }

  if (tipo.requiere_extranjero && !actor.extranjero) {
    return false;
  }

  return true;
}

export const estadoDocumentoLabels: Record<string, string> = {
  pendiente: "Pendiente",
  recibido: "Recibido",
  por_corregir: "Por corregir",
  validado: "Validado",
};

export const estadoDocumentoBadgeClasses: Record<string, string> = {
  pendiente: "bg-status-neutral text-status-neutral-foreground",
  recibido: "bg-status-info text-status-info-foreground",
  por_corregir: "bg-status-warning text-status-warning-foreground",
  validado: "bg-status-success text-status-success-foreground",
};
