export const AVISO_PRIVACIDAD_VERSION = "v0.1-preliminar-2026-12";

export const AVISO_PRIVACIDAD_PARRAFOS: string[] = [
  "Raíz y Forma es responsable del tratamiento de los datos personales que proporciones a través de este portal.",
  "Datos que recabamos: nombre o razón social, RFC, teléfono, correo electrónico, domicilio, estado civil, datos del inmueble, datos financieros, referencias e identificación oficial, así como los documentos que cargues.",
  "Finalidades: integrar y revisar tu expediente, validar la información, elaborar el contrato de arrendamiento, la póliza y los pagarés, y mantener comunicación contigo sobre el proceso.",
  "Transferencias: tus datos podrán compartirse con el proveedor de investigación que contrate Raíz y Forma y con las partes necesarias para la elaboración de los documentos contractuales.",
  "Derechos ARCO: puedes solicitar el acceso, rectificación, cancelación u oposición al tratamiento de tus datos por los medios de contacto que Raíz y Forma te haya proporcionado.",
  "Seguridad y conservación: aplicamos medidas administrativas, técnicas y físicas para proteger tu información y la conservamos durante el tiempo necesario para las finalidades descritas.",
  "Al marcar la casilla y continuar, otorgas tu consentimiento para el tratamiento de tus datos conforme a este aviso.",
  "Versión preliminar sujeta a la versión legal final que proporcione Raíz y Forma.",
];

export type ParrafoAviso = {
  texto: string;
  titulo: string | null;
  contenido: string;
};

export function parsearAvisoPrivacidad(
  parrafos: readonly string[] = AVISO_PRIVACIDAD_PARRAFOS,
): ParrafoAviso[] {
  return parrafos.map((texto) => {
    const coincidencia = /^([^:]{1,40}):\s+(.+)$/.exec(texto);

    if (!coincidencia) {
      return { texto, titulo: null, contenido: texto };
    }

    const titulo = coincidencia[1]?.trim() ?? "";
    const contenido = coincidencia[2]?.trim() ?? "";

    if (!titulo || !contenido) {
      return { texto, titulo: null, contenido: texto };
    }

    return { texto, titulo, contenido };
  });
}

export type PuntoResumenAviso = {
  icono: "datos" | "finalidades" | "seguridad";
  titulo: string;
  texto: string;
};

export const AVISO_PRIVACIDAD_RESUMEN: PuntoResumenAviso[] = [
  {
    icono: "datos",
    titulo: "Qué pedimos",
    texto:
      "Nombre o razón social, RFC, teléfono, correo, domicilio, datos del inmueble, financieros, referencias e identificación oficial.",
  },
  {
    icono: "finalidades",
    titulo: "Para qué se usa",
    texto:
      "Integrar y revisar tu expediente, validar la información, elaborar el contrato, la póliza y los pagarés.",
  },
  {
    icono: "seguridad",
    titulo: "Protección de datos",
    texto:
      "Aplicamos medidas administrativas, técnicas y físicas para proteger tu información.",
  },
];
