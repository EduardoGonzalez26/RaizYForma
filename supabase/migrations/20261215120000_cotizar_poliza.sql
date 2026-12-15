-- Cotización de póliza con rango y vigencia aplicados.
-- Los rangos de renta son intervalos (rango_renta_min, rango_renta_max].
-- Los montos de póliza están expresados sin IVA.

create or replace function public.cotizar_poliza(
  p_tipo_inmueble public.tipo_inmueble,
  p_tipo_poliza public.tipo_poliza,
  p_monto_renta numeric,
  p_fecha date default current_date
)
returns table (
  monto_poliza numeric,
  rango_renta_min numeric,
  rango_renta_max numeric,
  vigente_desde date,
  vigente_hasta date
)
language sql
stable
set search_path = public
as $$
  select
    t.monto_poliza,
    t.rango_renta_min,
    t.rango_renta_max,
    t.vigente_desde,
    t.vigente_hasta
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

comment on function public.cotizar_poliza(public.tipo_inmueble, public.tipo_poliza, numeric, date) is
  'Cotiza la póliza aplicable a una renta y fecha. Los rangos son intervalos (rango_renta_min, rango_renta_max] y los montos son sin IVA.';

-- Mantiene la firma y delega el cálculo en cotizar_poliza.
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
  select c.monto_poliza
  from public.cotizar_poliza(
    p_tipo_inmueble,
    p_tipo_poliza,
    p_monto_renta,
    p_fecha
  ) c;
$$;

revoke all on function public.cotizar_poliza(
  public.tipo_inmueble,
  public.tipo_poliza,
  numeric,
  date
) from public;
grant execute on function public.cotizar_poliza(
  public.tipo_inmueble,
  public.tipo_poliza,
  numeric,
  date
) to authenticated, service_role;
