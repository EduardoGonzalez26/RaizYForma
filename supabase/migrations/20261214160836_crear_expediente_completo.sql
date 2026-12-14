-- Alta atómica de expediente + 3 actores + 3 enlaces tokenizados.
-- El token en claro se genera en el servidor; aquí solo llega el hash SHA-256.

create or replace function public.crear_expediente_completo(
  p_asesor_id uuid,
  p_tipo_inmueble text,
  p_tipo_poliza text,
  p_duracion_meses integer,
  p_fecha_inicio date,
  p_fecha_terminacion date,
  p_fecha_firma date,
  p_periodo_gracia_dias integer,
  p_monto_renta numeric,
  p_notas text,
  p_actores jsonb
)
returns table (expediente_id uuid, folio text)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_expediente_id uuid;
  v_folio text;
  v_monto_poliza numeric;
  v_actor jsonb;
  v_actor_id uuid;
  v_token_hash text;
  v_expira_at timestamptz;
begin
  if p_actores is null
    or jsonb_typeof(p_actores) <> 'array'
    or jsonb_array_length(p_actores) <> 3
  then
    raise exception 'Se requieren exactamente 3 actores';
  end if;

  if p_monto_renta is not null then
    v_monto_poliza := public.calcular_monto_poliza(
      p_tipo_inmueble::public.tipo_inmueble,
      p_tipo_poliza::public.tipo_poliza,
      p_monto_renta,
      coalesce(p_fecha_inicio, current_date)
    );
  end if;

  insert into public.expedientes (
    asesor_id,
    tipo_inmueble,
    tipo_poliza,
    duracion_meses,
    fecha_inicio,
    fecha_terminacion,
    fecha_firma,
    periodo_gracia_dias,
    monto_renta,
    monto_poliza,
    notas,
    created_by
  )
  values (
    p_asesor_id,
    p_tipo_inmueble::public.tipo_inmueble,
    p_tipo_poliza::public.tipo_poliza,
    p_duracion_meses,
    p_fecha_inicio,
    p_fecha_terminacion,
    p_fecha_firma,
    p_periodo_gracia_dias,
    p_monto_renta,
    v_monto_poliza,
    nullif(btrim(coalesce(p_notas, '')), ''),
    auth.uid()
  )
  returning id, expedientes.folio into v_expediente_id, v_folio;

  for v_actor in select * from jsonb_array_elements(p_actores)
  loop
    v_token_hash := v_actor ->> 'token_hash';
    v_expira_at := (v_actor ->> 'expira_at')::timestamptz;

    if v_token_hash is null or v_expira_at is null then
      raise exception 'Cada actor requiere token_hash y expira_at';
    end if;

    insert into public.actores (
      expediente_id,
      rol,
      tipo_persona,
      nombre,
      celular,
      correo
    )
    values (
      v_expediente_id,
      (v_actor ->> 'rol')::public.rol_actor,
      (v_actor ->> 'tipo_persona')::public.tipo_persona,
      btrim(v_actor ->> 'nombre'),
      nullif(btrim(coalesce(v_actor ->> 'celular', '')), ''),
      nullif(btrim(coalesce(v_actor ->> 'correo', '')), '')
    )
    returning id into v_actor_id;

    insert into public.enlaces_captura (
      actor_id,
      token_hash,
      expira_at,
      canal
    )
    values (
      v_actor_id,
      v_token_hash,
      v_expira_at,
      'whatsapp'
    );
  end loop;

  return query select v_expediente_id, v_folio;
end;
$$;

revoke all on function public.crear_expediente_completo(
  uuid, text, text, integer, date, date, date, integer, numeric, text, jsonb
) from public;

grant execute on function public.crear_expediente_completo(
  uuid, text, text, integer, date, date, date, integer, numeric, text, jsonb
) to authenticated, service_role;
