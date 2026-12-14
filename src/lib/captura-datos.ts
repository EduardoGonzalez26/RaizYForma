export type Referencia = {
  nombre: string;
  telefono: string;
  relacion: string;
};

export function datoTexto(datos: unknown, key: string): string {
  if (!datos || typeof datos !== "object") {
    return "";
  }

  const value = (datos as Record<string, unknown>)[key];

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return "";
}

export function datoReferencias(datos: unknown): Referencia[] {
  const vacias = (): Referencia[] => [
    { nombre: "", telefono: "", relacion: "" },
    { nombre: "", telefono: "", relacion: "" },
    { nombre: "", telefono: "", relacion: "" },
  ];

  if (!datos || typeof datos !== "object") {
    return vacias();
  }

  const refs = (datos as Record<string, unknown>).referencias;

  if (!Array.isArray(refs)) {
    return vacias();
  }

  return [0, 1, 2].map((index) => {
    const item = refs[index];

    if (!item || typeof item !== "object") {
      return { nombre: "", telefono: "", relacion: "" };
    }

    const obj = item as Record<string, unknown>;

    return {
      nombre: typeof obj.nombre === "string" ? obj.nombre : "",
      telefono: typeof obj.telefono === "string" ? obj.telefono : "",
      relacion: typeof obj.relacion === "string" ? obj.relacion : "",
    };
  });
}
