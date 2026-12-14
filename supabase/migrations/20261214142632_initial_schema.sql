-- Raíz y Forma — Portal de expedientes
-- Modelo de datos Fase 1 (v0.1)

create extension if not exists "pgcrypto";

-- ============================================================================
-- Enums
-- ============================================================================

create type public.rol_actor as enum ('arrendador', 'inquilino', 'fiador');
create type public.tipo_persona as enum ('fisica', 'moral');
create type public.tipo_inmueble as enum ('habitacional', 'comercial');
create type public.tipo_poliza as enum ('basica', 'plus');
create type public.estatus_expediente as enum (
  'recibiendo_informacion',
  'en_revision',
  'completo_por_aprobar',
  'listo_para_investigacion',
  'en_investigacion',
  'aprobado',
  'observado'
);
create type public.estado_documento as enum ('pendiente', 'recibido', 'por_corregir', 'validado');
create type public.canal_envio as enum ('correo', 'whatsapp');
create type public.estado_notificacion as enum ('pendiente', 'enviada', 'fallida');
create type public.rol_personal as enum ('admin', 'operador');
create type public.tipo_actor_auditoria as enum ('personal', 'actor', 'sistema', 'anonimo');

comment on type public.estatus_expediente is
  'Estatus interno. Mapeo contractual: incompleta = recibiendo_informacion/en_revision/completo_por_aprobar/listo_para_investigacion; en investigacion = en_investigacion; aprobada = aprobado; rechazada/observada = observado.';

-- ============================================================================
-- Utilidades
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create sequence public.folio_expediente_seq start 1;

create or replace function public.generar_folio_expediente()
returns text
language plpgsql
volatile
set search_path = public
as $$
begin
  return 'RF-' || to_char(now(), 'YYYY') || '-' ||
    lpad(nextval('public.folio_expediente_seq')::text, 4, '0');
end;
$$;

-- ============================================================================
-- Tablas
-- ============================================================================

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  nombre text not null,
  correo text not null,
  rol public.rol_personal not null default 'operador',
  activo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.asesores (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  celular text,
  correo text,
  activo boolean not null default true,
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expedientes (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique default public.generar_folio_expediente(),
  asesor_id uuid references public.asesores(id) on delete set null,
  tipo_inmueble public.tipo_inmueble not null,
  tipo_poliza public.tipo_poliza not null,
  duracion_meses integer not null check (duracion_meses > 0),
  fecha_inicio date,
  fecha_terminacion date,
  fecha_firma date,
  periodo_gracia_dias integer not null default 0 check (periodo_gracia_dias >= 0),
  monto_renta numeric(12, 2) check (monto_renta is null or monto_renta > 0),
  monto_poliza numeric(12, 2) check (monto_poliza is null or monto_poliza >= 0),
  estatus public.estatus_expediente not null default 'recibiendo_informacion',
  notas text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expedientes_fechas_check check (
    fecha_inicio is null or fecha_terminacion is null or fecha_terminacion >= fecha_inicio
  )
);

comment on column public.expedientes.folio is
  'Folio único generado por el sistema con formato RF-YYYY-0001.';

create table public.actores (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes(id) on delete cascade,
  rol public.rol_actor not null,
  tipo_persona public.tipo_persona not null,
  nombre text not null,
  celular text,
  correo text,
  datos jsonb not null default '{}'::jsonb,
  extranjero boolean not null default false,
  aviso_privacidad_aceptado_at timestamptz,
  aviso_privacidad_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint actores_expediente_rol_unique unique (expediente_id, rol),
  constraint actores_datos_object_check check (jsonb_typeof(datos) = 'object')
);

comment on column public.actores.datos is
  'JSONB con la información particular del perfil según rol y tipo de persona.';

create table public.tipos_documento (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  descripcion text,
  roles_aplicables public.rol_actor[] not null,
  tipos_persona_aplicables public.tipo_persona[] not null
    default array['fisica', 'moral']::public.tipo_persona[],
  obligatorio boolean not null default true,
  requiere_extranjero boolean not null default false,
  activo boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tipos_documento_roles_check check (cardinality(roles_aplicables) > 0),
  constraint tipos_documento_personas_check check (cardinality(tipos_persona_aplicables) > 0)
);

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.actores(id) on delete cascade,
  tipo_documento_id uuid not null references public.tipos_documento(id) on delete restrict,
  archivo_path text not null,
  mime text not null,
  tamano_bytes integer not null check (tamano_bytes > 0),
  hash text,
  estado public.estado_documento not null default 'pendiente',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documentos_actor_tipo_unique unique (actor_id, tipo_documento_id)
);

create table public.enlaces_captura (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.actores(id) on delete cascade,
  token_hash text not null unique,
  expira_at timestamptz not null,
  revoked_at timestamptz,
  last_used_at timestamptz,
  canal public.canal_envio not null default 'correo',
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint enlaces_token_hash_check check (length(token_hash) = 64)
);

comment on column public.enlaces_captura.token_hash is
  'SHA-256 hex del token. El token en claro nunca se almacena.';

create table public.historial_estatus (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes(id) on delete cascade,
  estatus_anterior public.estatus_expediente,
  estatus_nuevo public.estatus_expediente not null,
  nota text,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.auditoria (
  id uuid primary key default gen_random_uuid(),
  accion text not null,
  entidad text not null,
  entidad_id uuid,
  actor_tipo public.tipo_actor_auditoria not null default 'sistema',
  actor_id uuid,
  ip inet,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint auditoria_metadata_object_check check (jsonb_typeof(metadata) = 'object')
);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.actores(id) on delete set null,
  canal public.canal_envio not null,
  destinatario text not null,
  plantilla text,
  estado public.estado_notificacion not null default 'pendiente',
  provider_message_id text,
  sent_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

create table public.tabulador_poliza (
  id uuid primary key default gen_random_uuid(),
  tipo_inmueble public.tipo_inmueble not null,
  tipo_poliza public.tipo_poliza not null,
  rango_renta_min numeric(12, 2) not null check (rango_renta_min >= 0),
  rango_renta_max numeric(12, 2),
  monto_poliza numeric(12, 2) not null check (monto_poliza >= 0),
  vigente_desde date not null,
  vigente_hasta date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tabulador_rango_check check (
    rango_renta_max is null or rango_renta_max > rango_renta_min
  ),
  constraint tabulador_vigencia_check check (
    vigente_hasta is null or vigente_hasta >= vigente_desde
  ),
  constraint tabulador_rango_unico unique nulls not distinct (
    tipo_inmueble,
    tipo_poliza,
    vigente_desde,
    rango_renta_min,
    rango_renta_max
  )
);

comment on table public.tabulador_poliza is
  'Tabulador de montos de póliza por tipo de inmueble, tipo de póliza y rango de renta.';

-- ============================================================================
-- Índices
-- ============================================================================

create index expedientes_estatus_idx on public.expedientes (estatus);
create index expedientes_asesor_id_idx on public.expedientes (asesor_id);
create index expedientes_created_at_idx on public.expedientes (created_at desc);

create index actores_expediente_id_idx on public.actores (expediente_id);

create index documentos_actor_id_idx on public.documentos (actor_id);
create index documentos_estado_idx on public.documentos (estado);

create index enlaces_captura_actor_id_idx on public.enlaces_captura (actor_id);

create index historial_estatus_expediente_id_idx
  on public.historial_estatus (expediente_id, created_at desc);

create index auditoria_entidad_idx on public.auditoria (entidad, entidad_id, created_at desc);

create index notificaciones_actor_id_idx on public.notificaciones (actor_id, created_at desc);

create index tabulador_lookup_idx on public.tabulador_poliza (
  tipo_inmueble,
  tipo_poliza,
  vigente_desde,
  rango_renta_min,
  rango_renta_max
);

-- ============================================================================
-- Funciones de apoyo
-- ============================================================================

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = auth.uid()
      and p.activo = true
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = auth.uid()
      and p.activo = true
      and p.rol = 'admin'
  );
$$;

create or replace function public.calcular_monto_poliza(
  p_tipo_inmueble public.tipo_inmueble,
  p_tipo_poliza public.tipo_poliza,
  p_monto_renta numeric,
  p_fecha date default current_date
)
returns numeric
language sql
stable
set search_path = public
as $$
  select t.monto_poliza
  from public.tabulador_poliza t
  where t.tipo_inmueble = p_tipo_inmueble
    and t.tipo_poliza = p_tipo_poliza
    and t.vigente_desde <= p_fecha
    and (t.vigente_hasta is null or t.vigente_hasta >= p_fecha)
    and p_monto_renta > t.rango_renta_min
    and (t.rango_renta_max is null or p_monto_renta <= t.rango_renta_max)
  order by t.rango_renta_max nulls last, t.vigente_desde desc
  limit 1;
$$;

-- Perfil inactivo automático al crear un usuario en Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, nombre, correo, rol, activo)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), new.email, 'Usuario'),
    coalesce(new.email, ''),
    'operador',
    false
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create or replace function public.registrar_historial_estatus()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nota text;
begin
  v_nota := nullif(current_setting('app.nota_estatus', true), '');

  if tg_op = 'INSERT' then
    insert into public.historial_estatus (
      expediente_id,
      estatus_anterior,
      estatus_nuevo,
      nota,
      user_id
    )
    values (new.id, null, new.estatus, v_nota, auth.uid());
  elsif tg_op = 'UPDATE' and new.estatus is distinct from old.estatus then
    insert into public.historial_estatus (
      expediente_id,
      estatus_anterior,
      estatus_nuevo,
      nota,
      user_id
    )
    values (new.id, old.estatus, new.estatus, v_nota, auth.uid());
  end if;

  return new;
end;
$$;

-- ============================================================================
-- Triggers
-- ============================================================================

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger asesores_set_updated_at
  before update on public.asesores
  for each row execute function public.set_updated_at();

create trigger expedientes_set_updated_at
  before update on public.expedientes
  for each row execute function public.set_updated_at();

create trigger actores_set_updated_at
  before update on public.actores
  for each row execute function public.set_updated_at();

create trigger tipos_documento_set_updated_at
  before update on public.tipos_documento
  for each row execute function public.set_updated_at();

create trigger documentos_set_updated_at
  before update on public.documentos
  for each row execute function public.set_updated_at();

create trigger tabulador_poliza_set_updated_at
  before update on public.tabulador_poliza
  for each row execute function public.set_updated_at();

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger expedientes_historial_insert
  after insert on public.expedientes
  for each row execute function public.registrar_historial_estatus();

create trigger expedientes_historial_update
  after update of estatus on public.expedientes
  for each row execute function public.registrar_historial_estatus();

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.asesores enable row level security;
alter table public.expedientes enable row level security;
alter table public.actores enable row level security;
alter table public.tipos_documento enable row level security;
alter table public.documentos enable row level security;
alter table public.enlaces_captura enable row level security;
alter table public.historial_estatus enable row level security;
alter table public.auditoria enable row level security;
alter table public.notificaciones enable row level security;
alter table public.tabulador_poliza enable row level security;

-- profiles: cada usuario ve su perfil; los admin ven todos. Las escrituras van por service_role.
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (user_id = auth.uid());

create policy "profiles_select_admin"
  on public.profiles for select to authenticated
  using (public.is_admin());

-- Catálogos y operación: personal activo.
create policy "asesores_staff_all"
  on public.asesores for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "expedientes_staff_all"
  on public.expedientes for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "actores_staff_all"
  on public.actores for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "documentos_staff_all"
  on public.documentos for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "enlaces_captura_staff_all"
  on public.enlaces_captura for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "notificaciones_staff_all"
  on public.notificaciones for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Catálogos administrables: lectura para personal, escritura solo admin.
create policy "tipos_documento_staff_select"
  on public.tipos_documento for select to authenticated
  using (public.is_staff());

create policy "tipos_documento_admin_all"
  on public.tipos_documento for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "tabulador_poliza_staff_select"
  on public.tabulador_poliza for select to authenticated
  using (public.is_staff());

create policy "tabulador_poliza_admin_all"
  on public.tabulador_poliza for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Historial: lo escribe el trigger (security definer); el personal solo lee.
create policy "historial_estatus_staff_select"
  on public.historial_estatus for select to authenticated
  using (public.is_staff());

-- Auditoría: el personal lee y agrega registros; no se modifica ni se borra.
create policy "auditoria_staff_select"
  on public.auditoria for select to authenticated
  using (public.is_staff());

create policy "auditoria_staff_insert"
  on public.auditoria for insert to authenticated
  with check (public.is_staff());

-- ============================================================================
-- Permisos
-- ============================================================================

revoke all on table
  public.profiles,
  public.asesores,
  public.expedientes,
  public.actores,
  public.tipos_documento,
  public.documentos,
  public.enlaces_captura,
  public.historial_estatus,
  public.auditoria,
  public.notificaciones,
  public.tabulador_poliza
from anon, authenticated;

grant select on public.profiles to authenticated;

grant select, insert, update, delete on public.asesores to authenticated;
grant select, insert, update, delete on public.expedientes to authenticated;
grant select, insert, update, delete on public.actores to authenticated;
grant select, insert, update, delete on public.tipos_documento to authenticated;
grant select, insert, update, delete on public.documentos to authenticated;
grant select, insert, update, delete on public.enlaces_captura to authenticated;
grant select on public.historial_estatus to authenticated;
grant select, insert on public.auditoria to authenticated;
grant select, insert, update, delete on public.notificaciones to authenticated;
grant select, insert, update, delete on public.tabulador_poliza to authenticated;

revoke all on sequence public.folio_expediente_seq from anon, authenticated;
grant usage, select on sequence public.folio_expediente_seq to authenticated, service_role;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated, service_role;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, service_role;

revoke all on function public.calcular_monto_poliza(
  public.tipo_inmueble,
  public.tipo_poliza,
  numeric,
  date
) from public;
grant execute on function public.calcular_monto_poliza(
  public.tipo_inmueble,
  public.tipo_poliza,
  numeric,
  date
) to authenticated, service_role;

revoke all on function public.generar_folio_expediente() from public;
grant execute on function public.generar_folio_expediente() to authenticated, service_role;
