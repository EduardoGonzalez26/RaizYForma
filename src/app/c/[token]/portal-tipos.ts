import type { RolCaptura, TipoPersonaCaptura } from "@/lib/validations/captura";

export type ActorPortal = {
  nombre: string;
  celular: string | null;
  correo: string | null;
  rol: RolCaptura;
  tipo_persona: TipoPersonaCaptura;
  datos: unknown;
  extranjero: boolean;
  aviso_privacidad_aceptado_at: string | null;
  aviso_privacidad_version: string | null;
};

export type ExpedientePortal = {
  folio: string;
  tipo_inmueble: "habitacional" | "comercial";
  monto_renta: number | null;
  fecha_inicio: string | null;
};
