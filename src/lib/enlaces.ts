import { createHash, randomBytes } from "node:crypto";
import { ENLACE_EXPIRACION_DIAS } from "./enlaces-shared";

export {
  construirMensajeWhatsApp,
  construirUrlEnlace,
  ENLACE_EXPIRACION_DIAS,
} from "./enlaces-shared";

export type TokenEnlace = {
  token: string;
  tokenHash: string;
  expiraAt: string;
};

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generarTokenEnlace(now: Date = new Date()): TokenEnlace {
  const token = randomBytes(32).toString("base64url");
  const expiraAt = new Date(
    now.getTime() + ENLACE_EXPIRACION_DIAS * 24 * 60 * 60 * 1000,
  ).toISOString();

  return { token, tokenHash: hashToken(token), expiraAt };
}
