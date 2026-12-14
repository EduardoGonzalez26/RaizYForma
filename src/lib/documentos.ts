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
  pendiente: "bg-slate-100 text-slate-800",
  recibido: "bg-sky-100 text-sky-800",
  por_corregir: "bg-amber-100 text-amber-800",
  validado: "bg-emerald-100 text-emerald-800",
};
