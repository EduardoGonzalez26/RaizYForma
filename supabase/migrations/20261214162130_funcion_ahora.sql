-- Hora del servidor de base de datos para evaluar vigencias en request time.

create or replace function public.ahora()
returns timestamptz
language sql
stable
set search_path = public
as $$
  select now();
$$;

revoke all on function public.ahora() from public;
grant execute on function public.ahora() to authenticated, service_role;
