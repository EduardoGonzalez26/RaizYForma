-- Ajustes de captura y catálogo de documentos según retroalimentación del cliente.
-- - Condiciones de aplicabilidad por datos del actor (extranjero, ocupación, garantía del fiador).
-- - Varios archivos por requisito en comprobantes de ingresos.
-- - Pasaporte para extranjeros (de momento solo pasaporte; forma migratoria queda inactiva).
-- - Constancia de situación fiscal para inquilino persona física independiente.
-- - Propiedad en garantía del fiador: predial y escritura(s) del inmueble dado en garantía.

alter table public.tipos_documento
  add column if not exists condicion text,
  add column if not exists permite_multiples boolean not null default false;

alter table public.tipos_documento
  drop constraint if exists tipos_documento_condicion_check;

alter table public.tipos_documento
  add constraint tipos_documento_condicion_check
  check (
    condicion is null
    or condicion in (
      'no_extranjero',
      'ocupacion_independiente',
      'fiador_propiedad',
      'fiador_ingresos'
    )
  );

alter table public.documentos
  drop constraint if exists documentos_actor_tipo_unique;

create index if not exists documentos_actor_tipo_idx
  on public.documentos (actor_id, tipo_documento_id);

update public.tipos_documento
set condicion = 'no_extranjero'
where codigo = 'ine_pasaporte';

insert into public.tipos_documento (
  codigo,
  nombre,
  descripcion,
  roles_aplicables,
  tipos_persona_aplicables,
  obligatorio,
  requiere_extranjero,
  activo,
  orden,
  condicion,
  permite_multiples
)
values
  (
    'pasaporte',
    'Pasaporte',
    'Pasaporte vigente de la persona extranjera.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    true,
    true,
    true,
    15,
    null,
    false
  ),
  (
    'constancia_situacion_fiscal_independiente',
    'Constancia de situación fiscal actualizada',
    'Obligatoria si tu ocupación es Independiente.',
    array['inquilino']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    true,
    false,
    true,
    112,
    'ocupacion_independiente',
    false
  )
on conflict (codigo) do update
set
  nombre = excluded.nombre,
  descripcion = excluded.descripcion,
  roles_aplicables = excluded.roles_aplicables,
  tipos_persona_aplicables = excluded.tipos_persona_aplicables,
  obligatorio = excluded.obligatorio,
  requiere_extranjero = excluded.requiere_extranjero,
  activo = excluded.activo,
  orden = excluded.orden,
  condicion = excluded.condicion,
  permite_multiples = excluded.permite_multiples;

-- De momento para extranjeros solo se solicita pasaporte.
update public.tipos_documento
set activo = false
where codigo = 'forma_migratoria';

update public.tipos_documento
set
  condicion = 'fiador_ingresos',
  permite_multiples = true,
  descripcion = 'Sube los recibos de nómina y estados de cuenta que comprueben los ingresos de los últimos 3 meses. Puedes adjuntar varios archivos.'
where codigo = 'comprobante_ingresos';

update public.tipos_documento
set
  permite_multiples = true,
  descripcion = 'Sube los estados de cuenta de la empresa de los últimos 3 meses. Puedes adjuntar varios archivos.'
where codigo = 'estados_cuenta_empresa';

update public.tipos_documento
set
  roles_aplicables = array['arrendador', 'fiador']::public.rol_actor[],
  condicion = 'fiador_propiedad',
  descripcion = 'Comprobante de pago del impuesto predial del inmueble (o de la propiedad en garantía si eres fiador).'
where codigo = 'predial';

update public.tipos_documento
set
  roles_aplicables = array['arrendador', 'fiador']::public.rol_actor[],
  condicion = 'fiador_propiedad',
  descripcion = 'Escritura o título de propiedad del inmueble (o de la propiedad en garantía si eres fiador).'
where codigo = 'escritura';

-- Sustituido por predial + escritura para el fiador que garantiza con propiedad.
update public.tipos_documento
set activo = false
where codigo = 'propiedad_en_garantia';

-- Completitud con condiciones de aplicabilidad y varios archivos por requisito.
create or replace function public.expediente_esta_completo(p_expediente_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  with actores_exp as (
    select
      a.id,
      a.rol,
      a.tipo_persona,
      a.extranjero,
      a.aviso_privacidad_aceptado_at,
      a.datos
    from public.actores a
    where a.expediente_id = p_expediente_id
  ),
  requeridos as (
    select a.id as actor_id, td.id as tipo_documento_id
    from actores_exp a
    join public.tipos_documento td
      on td.activo
     and a.rol = any(td.roles_aplicables)
     and a.tipo_persona = any(td.tipos_persona_aplicables)
     and (not td.requiere_extranjero or a.extranjero)
     and (
       td.condicion is null
       or (td.condicion = 'no_extranjero' and not a.extranjero)
       or (
         td.condicion = 'ocupacion_independiente'
         and coalesce(a.datos ->> 'ocupacion', '') = 'independiente'
       )
       or (
         td.condicion = 'fiador_propiedad'
         and (
           a.rol <> 'fiador'
           or coalesce(a.datos ->> 'garantia_tipo', '') = 'propiedad'
         )
       )
       or (
         td.condicion = 'fiador_ingresos'
         and (
           a.rol <> 'fiador'
           or coalesce(a.datos ->> 'garantia_tipo', '') = 'ingresos'
         )
       )
     )
    where td.obligatorio
  )
  select
    exists (select 1 from public.expedientes e where e.id = p_expediente_id)
    and (select count(*) from actores_exp) = 3
    and coalesce(
      (
        select bool_and(aviso_privacidad_aceptado_at is not null)
        from actores_exp
      ),
      false
    )
    and not exists (
      select 1
      from requeridos r
      left join public.documentos d
        on d.actor_id = r.actor_id
       and d.tipo_documento_id = r.tipo_documento_id
      where d.id is null
         or d.estado not in (
           'recibido'::public.estado_documento,
           'validado'::public.estado_documento
         )
    );
$$;
