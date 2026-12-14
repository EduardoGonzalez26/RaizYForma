-- Máquina de estatus, completitud automática y transiciones manuales.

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
      a.aviso_privacidad_aceptado_at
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

create or replace function public.recalcular_estatus_expediente(p_expediente_id uuid)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_estatus public.estatus_expediente;
  v_nuevo public.estatus_expediente;
  v_completo boolean;
  v_actividad boolean;
  v_nota text;
begin
  select e.estatus
    into v_estatus
  from public.expedientes e
  where e.id = p_expediente_id
  for update;

  if not found then
    return null;
  end if;

  v_completo := public.expediente_esta_completo(p_expediente_id);

  select
    exists (
      select 1
      from public.actores a
      where a.expediente_id = p_expediente_id
        and (
          a.aviso_privacidad_aceptado_at is not null
          or a.datos <> '{}'::jsonb
        )
    )
    or exists (
      select 1
      from public.documentos d
      join public.actores a on a.id = d.actor_id
      where a.expediente_id = p_expediente_id
    )
  into v_actividad;

  if v_completo and v_estatus in ('recibiendo_informacion', 'en_revision') then
    v_nuevo := 'completo_por_aprobar';
    v_nota := 'Expediente completo: checklist y aviso de privacidad cumplidos.';
  elsif not v_completo and v_estatus in ('completo_por_aprobar', 'listo_para_investigacion') then
    v_nuevo := 'en_revision';
    v_nota := 'El expediente requiere revisión: falta un documento obligatorio o hay uno por corregir.';
  elsif v_actividad and v_estatus = 'recibiendo_informacion' then
    v_nuevo := 'en_revision';
    v_nota := 'Se recibió información de los actores; expediente en revisión.';
  else
    return v_estatus::text;
  end if;

  perform set_config('app.nota_estatus', v_nota, true);

  update public.expedientes
  set estatus = v_nuevo
  where id = p_expediente_id;

  insert into public.auditoria (
    accion,
    entidad,
    entidad_id,
    actor_tipo,
    actor_id,
    metadata
  )
  values (
    'cambio_estatus_automatico',
    'expedientes',
    p_expediente_id,
    case
      when auth.uid() is not null then 'personal'::public.tipo_actor_auditoria
      else 'sistema'::public.tipo_actor_auditoria
    end,
    auth.uid(),
    jsonb_build_object(
      'estatus_anterior', v_estatus,
      'estatus_nuevo', v_nuevo,
      'nota', v_nota
    )
  );

  return v_nuevo::text;
end;
$$;

create or replace function public.cambiar_estatus_expediente(
  p_expediente_id uuid,
  p_nuevo_estatus text,
  p_nota text default null
)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_actual public.estatus_expediente;
  v_nuevo public.estatus_expediente;
  v_nota text;
begin
  select e.estatus
    into v_actual
  from public.expedientes e
  where e.id = p_expediente_id
  for update;

  if not found then
    raise exception 'Expediente no encontrado';
  end if;

  v_nuevo := p_nuevo_estatus::public.estatus_expediente;
  v_nota := nullif(btrim(coalesce(p_nota, '')), '');

  if not (
    (v_actual = 'completo_por_aprobar' and v_nuevo = 'listo_para_investigacion')
    or (v_actual = 'listo_para_investigacion' and v_nuevo = 'en_investigacion')
    or (v_actual = 'en_investigacion' and v_nuevo in ('aprobado', 'observado'))
    or (v_actual = 'observado' and v_nuevo = 'en_revision')
  ) then
    raise exception 'Transición de estatus no permitida';
  end if;

  perform set_config('app.nota_estatus', coalesce(v_nota, ''), true);

  update public.expedientes
  set estatus = v_nuevo
  where id = p_expediente_id;

  insert into public.auditoria (
    accion,
    entidad,
    entidad_id,
    actor_tipo,
    actor_id,
    metadata
  )
  values (
    'cambio_estatus',
    'expedientes',
    p_expediente_id,
    case
      when auth.uid() is not null then 'personal'::public.tipo_actor_auditoria
      else 'sistema'::public.tipo_actor_auditoria
    end,
    auth.uid(),
    jsonb_build_object(
      'estatus_anterior', v_actual,
      'estatus_nuevo', v_nuevo,
      'nota', v_nota
    )
  );

  return v_nuevo::text;
end;
$$;

revoke all on function public.expediente_esta_completo(uuid) from public;
grant execute on function public.expediente_esta_completo(uuid) to authenticated, service_role;

revoke all on function public.recalcular_estatus_expediente(uuid) from public;
grant execute on function public.recalcular_estatus_expediente(uuid) to authenticated, service_role;

revoke all on function public.cambiar_estatus_expediente(uuid, text, text) from public;
grant execute on function public.cambiar_estatus_expediente(uuid, text, text) to authenticated, service_role;
