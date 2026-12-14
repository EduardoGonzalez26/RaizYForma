export type AceptarAvisoResult =
  | { ok: true }
  | { ok: false; error: string };

export type GuardarCapturaResult =
  | { ok: true; guardadoAt: string }
  | { ok: false; error: string };

export type SubirDocumentoResult =
  | { ok: true }
  | { ok: false; error: string };
