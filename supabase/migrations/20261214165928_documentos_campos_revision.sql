-- Campos de apoyo para la carga y revisión de documentos.

alter table public.documentos
  add column if not exists nombre_archivo text,
  add column if not exists nota_revision text;
