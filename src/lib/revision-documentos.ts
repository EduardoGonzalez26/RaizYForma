import {
  aplicaDocumento,
  descripcionDocumentoVisible,
  type TipoDocumentoAplicable,
} from "@/lib/documentos";

export type FiltroEstadoRevision =
  | "todos"
  | "por_revisar"
  | "validados"
  | "por_corregir"
  | "sin_archivo";

export type FiltroActorRevision =
  | "todos"
  | "arrendador"
  | "inquilino"
  | "fiador";

export const FILTROS_ESTADO_REVISION: ReadonlyArray<{
  value: FiltroEstadoRevision;
  label: string;
}> = [
  { value: "todos", label: "Todos" },
  { value: "por_revisar", label: "Por revisar" },
  { value: "validados", label: "Validados" },
  { value: "por_corregir", label: "Por corregir" },
  { value: "sin_archivo", label: "Sin archivo" },
];

export const FILTROS_ACTOR_REVISION: ReadonlyArray<{
  value: FiltroActorRevision;
  label: string;
}> = [
  { value: "todos", label: "Todos" },
  { value: "arrendador", label: "Arrendador" },
  { value: "inquilino", label: "Inquilino" },
  { value: "fiador", label: "Fiador" },
];

export const MOTIVOS_CORRECCION = [
  "Imagen borrosa o ilegible",
  "Falta reverso o páginas",
  "Documento vencido",
  "No corresponde al requisito",
] as const;

export const ESTADO_PAQUETE_LABELS: Record<string, string> = {
  validado: "Validado",
  recibido: "Sin validar",
  por_corregir: "Por corregir",
};

export const ESTADO_PAQUETE_BADGE_CLASSES: Record<string, string> = {
  validado: "bg-status-approved text-status-approved-foreground",
  recibido: "bg-status-info text-status-info-foreground",
  por_corregir: "bg-status-warning text-status-warning-foreground",
};

export type ItemRevision = {
  id: string;
  documentoId: string | null;
  grupoId?: string;
  tipoDocumentoId: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  obligatorio: boolean;
  estado: string;
  nombreArchivo: string | null;
  mime: string | null;
  tamanoBytes: number | null;
  notaRevision: string | null;
  subidoAt: string | null;
  urlFirmada: string | null;
};

export type ActorRevision = {
  id: string;
  rol: string;
  nombre: string;
  tipoPersona: string;
  extranjero: boolean;
  items: ItemRevision[];
};

export type DocumentoRevisionCrudo = {
  id: string;
  actor_id?: string;
  tipo_documento_id: string;
  nombre_archivo: string | null;
  mime: string | null;
  tamano_bytes: number | null;
  estado: string;
  nota_revision: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  urlFirmada?: string | null;
};

export type ActorRevisionEntrada = {
  id: string;
  rol: string;
  tipo_persona: string;
  nombre: string;
  extranjero: boolean;
  datos?: unknown;
};

export type ResumenRevision = {
  total: number;
  totalObligatorios: number;
  obligatoriosCargados: number;
  obligatoriosValidados: number;
  porRevisar: number;
  validados: number;
  porCorregir: number;
  sinArchivo: number;
  porcentajeObligatorios: number;
  completoYValidado: boolean;
};

export type ConteosRevision = Record<FiltroEstadoRevision, number>;

export type DocumentoCargadoRevision = {
  actor: ActorRevision;
  item: ItemRevision;
};

const ROL_ORDEN: Record<string, number> = {
  arrendador: 0,
  inquilino: 1,
  fiador: 2,
};

export function ordenarActoresRevision<T extends { rol: string }>(
  actores: ReadonlyArray<T>,
): T[] {
  return [...actores].sort(
    (a, b) => (ROL_ORDEN[a.rol] ?? 99) - (ROL_ORDEN[b.rol] ?? 99),
  );
}

export function construirActorRevision(
  actor: ActorRevisionEntrada,
  tiposDocumento: ReadonlyArray<TipoDocumentoAplicable>,
  documentos: ReadonlyArray<DocumentoRevisionCrudo>,
): ActorRevision {
  const documentosActor = documentos.filter(
    (documento) =>
      !documento.actor_id || documento.actor_id === actor.id,
  );

  const items = [...tiposDocumento]
    .sort((a, b) => a.orden - b.orden)
    .filter((tipo) => aplicaDocumento(tipo, actor))
    .flatMap((tipo) => {
      const documentosTipo = documentosActor.filter(
        (item) => item.tipo_documento_id === tipo.id,
      );
      const documentosItem = documentosTipo.length > 0 ? documentosTipo : [null];

      return documentosItem.map((documento): ItemRevision => ({
        id: documento?.id ?? `${actor.id}:${tipo.id}`,
        documentoId: documento?.id ?? null,
        grupoId: `${actor.id}:${tipo.id}`,
        tipoDocumentoId: tipo.id,
        codigo: tipo.codigo,
        nombre: tipo.nombre,
        descripcion: descripcionDocumentoVisible(tipo.descripcion, actor.rol),
        obligatorio: tipo.obligatorio,
        estado: documento?.estado ?? "pendiente",
        nombreArchivo: documento?.nombre_archivo ?? null,
        mime: documento?.mime ?? null,
        tamanoBytes: documento?.tamano_bytes ?? null,
        notaRevision: documento?.nota_revision ?? null,
        subidoAt: documento
          ? (documento.updated_at ?? documento.created_at ?? null)
          : null,
        urlFirmada: documento?.urlFirmada ?? null,
      }));
    });

  return {
    id: actor.id,
    rol: actor.rol,
    nombre: actor.nombre,
    tipoPersona: actor.tipo_persona,
    extranjero: actor.extranjero,
    items,
  };
}

export function resumirRevision(
  items: ReadonlyArray<ItemRevision>,
): ResumenRevision {
  let total = 0;
  let totalObligatorios = 0;
  let obligatoriosCargados = 0;
  let obligatoriosValidados = 0;
  let porRevisar = 0;
  let validados = 0;
  let porCorregir = 0;
  let sinArchivo = 0;
  const grupos = new Map<string, ItemRevision[]>();

  for (const item of items) {
    total += 1;
    const tieneArchivo = item.documentoId !== null;

    if (item.estado === "recibido") {
      porRevisar += 1;
    }
    if (item.estado === "validado") {
      validados += 1;
    }
    if (item.estado === "por_corregir") {
      porCorregir += 1;
    }
    if (!tieneArchivo) {
      sinArchivo += 1;
    }

    const claveGrupo = item.grupoId ?? item.id;
    const grupo = grupos.get(claveGrupo);

    if (grupo) {
      grupo.push(item);
    } else {
      grupos.set(claveGrupo, [item]);
    }
  }

  for (const grupo of grupos.values()) {
    const primero = grupo[0];

    if (!primero?.obligatorio) {
      continue;
    }

    totalObligatorios += 1;
    const documentosGrupo = grupo.filter((item) => item.documentoId !== null);

    if (documentosGrupo.length > 0) {
      obligatoriosCargados += 1;

      if (documentosGrupo.every((item) => item.estado === "validado")) {
        obligatoriosValidados += 1;
      }
    }
  }

  const porcentajeObligatorios =
    totalObligatorios > 0
      ? Math.round((obligatoriosCargados / totalObligatorios) * 100)
      : 0;

  const completoYValidado =
    obligatoriosCargados === totalObligatorios &&
    obligatoriosValidados === totalObligatorios &&
    porRevisar === 0 &&
    porCorregir === 0;

  return {
    total,
    totalObligatorios,
    obligatoriosCargados,
    obligatoriosValidados,
    porRevisar,
    validados,
    porCorregir,
    sinArchivo,
    porcentajeObligatorios,
    completoYValidado,
  };
}

export function textoResumenRevision(resumen: ResumenRevision): string {
  return `${resumen.obligatoriosCargados} de ${resumen.totalObligatorios} obligatorios cargados · ${resumen.obligatoriosValidados} validados`;
}

export function itemCoincideFiltroEstado(
  item: ItemRevision,
  filtro: FiltroEstadoRevision,
): boolean {
  switch (filtro) {
    case "todos":
      return true;
    case "por_revisar":
      return item.documentoId !== null && item.estado === "recibido";
    case "validados":
      return item.estado === "validado";
    case "por_corregir":
      return item.estado === "por_corregir";
    case "sin_archivo":
      return item.documentoId === null;
  }
}

export function contarRevision(
  items: ReadonlyArray<ItemRevision>,
): ConteosRevision {
  const conteos: ConteosRevision = {
    todos: items.length,
    por_revisar: 0,
    validados: 0,
    por_corregir: 0,
    sin_archivo: 0,
  };

  for (const item of items) {
    if (item.documentoId !== null && item.estado === "recibido") {
      conteos.por_revisar += 1;
    }
    if (item.estado === "validado") {
      conteos.validados += 1;
    }
    if (item.estado === "por_corregir") {
      conteos.por_corregir += 1;
    }
    if (item.documentoId === null) {
      conteos.sin_archivo += 1;
    }
  }

  return conteos;
}

export function filtrarItemsPorActor(
  actores: ReadonlyArray<ActorRevision>,
  filtroActor: FiltroActorRevision,
): ItemRevision[] {
  return actores
    .filter((actor) => filtroActor === "todos" || actor.rol === filtroActor)
    .flatMap((actor) => actor.items);
}

export function filtrarActoresRevision(
  actores: ReadonlyArray<ActorRevision>,
  filtroEstado: FiltroEstadoRevision,
  filtroActor: FiltroActorRevision,
): ActorRevision[] {
  return actores
    .filter((actor) => filtroActor === "todos" || actor.rol === filtroActor)
    .map((actor) => ({
      ...actor,
      items: actor.items.filter((item) =>
        itemCoincideFiltroEstado(item, filtroEstado),
      ),
    }))
    .filter((actor) => actor.items.length > 0);
}

export function agregarMotivoNota(nota: string, motivo: string): string {
  if (nota.toLowerCase().includes(motivo.toLowerCase())) {
    return nota;
  }

  const base = nota.trim().replace(/[.,;\s]+$/g, "");
  return base ? `${base}. ${motivo}` : motivo;
}

export function listaDocumentosCargados(
  actores: ReadonlyArray<ActorRevision>,
): DocumentoCargadoRevision[] {
  const resultado: DocumentoCargadoRevision[] = [];

  for (const actor of actores) {
    for (const item of actor.items) {
      if (item.documentoId !== null) {
        resultado.push({ actor, item });
      }
    }
  }

  return resultado;
}

export function indiceSiguienteRevision(
  estados: ReadonlyArray<string>,
  indiceActual: number,
): number | null {
  if (indiceActual < 0 || indiceActual >= estados.length) {
    return null;
  }

  for (let indice = indiceActual + 1; indice < estados.length; indice += 1) {
    if (estados[indice] === "recibido") {
      return indice;
    }
  }

  return indiceActual + 1 < estados.length ? indiceActual + 1 : null;
}

export function indiceAnteriorRevision(indiceActual: number): number | null {
  return indiceActual > 0 ? indiceActual - 1 : null;
}
