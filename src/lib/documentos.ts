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
  condicion?: string | null;
  permite_multiples?: boolean;
};

export type TipoDocumentoRegla = Pick<
  TipoDocumentoAplicable,
  | "activo"
  | "roles_aplicables"
  | "tipos_persona_aplicables"
  | "requiere_extranjero"
  | "condicion"
>;

export type ActorAplicabilidad = {
  rol: string;
  tipo_persona: string;
  extranjero: boolean;
  datos?: unknown;
};

function datoActor(datos: unknown, key: string): string {
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return "";
  }

  const valor = (datos as Record<string, unknown>)[key];
  return typeof valor === "string" ? valor : "";
}

function cumpleCondicion(
  tipo: TipoDocumentoRegla,
  actor: ActorAplicabilidad,
): boolean {
  const condicion = tipo.condicion ?? null;

  if (!condicion) {
    return true;
  }

  switch (condicion) {
    case "no_extranjero":
      return !actor.extranjero;
    case "ocupacion_independiente":
      return datoActor(actor.datos, "ocupacion") === "independiente";
    case "fiador_propiedad":
      return (
        actor.rol !== "fiador" ||
        datoActor(actor.datos, "garantia_tipo") === "propiedad"
      );
    case "fiador_ingresos":
      return (
        actor.rol !== "fiador" ||
        datoActor(actor.datos, "garantia_tipo") === "ingresos"
      );
    default:
      return true;
  }
}

export function aplicaDocumento(
  tipo: TipoDocumentoRegla,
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

  return cumpleCondicion(tipo, actor);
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

/**
 * Limpia descripciones del catálogo para mostrarlas al usuario:
 * - quita notas internas de desarrollo como "(pendiente de confirmar)";
 * - la nota de sustitución por propiedad en garantía solo se muestra al fiador.
 */
export function descripcionDocumentoVisible(
  descripcion: string | null | undefined,
  rol?: string | null,
): string | null {
  if (!descripcion) {
    return null;
  }

  let texto = descripcion.replace(/\s*\(pendiente de confirmar\)/gi, "");

  if (rol && rol !== "fiador") {
    texto = texto.replace(
      /\s*Para fiador puede sustituirse por propiedad en garantía\.?/gi,
      "",
    );
  }

  texto = texto
    .replace(/\s+([.,;])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();

  return texto || null;
}
