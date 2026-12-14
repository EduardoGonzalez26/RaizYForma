-- Ajustes al catálogo de documentos según retroalimentación del cliente.

-- Separar el documento combinado "Predial y escritura" en dos documentos.
insert into public.tipos_documento (
  codigo,
  nombre,
  descripcion,
  roles_aplicables,
  tipos_persona_aplicables,
  obligatorio,
  requiere_extranjero,
  activo,
  orden
)
values
  (
    'predial',
    'Predial',
    'Comprobante de pago del impuesto predial del inmueble.',
    array['arrendador']::public.rol_actor[],
    array['fisica', 'moral']::public.tipo_persona[],
    true,
    false,
    true,
    20
  ),
  (
    'escritura',
    'Escritura(s) del inmueble',
    'Escritura o título de propiedad del inmueble.',
    array['arrendador']::public.rol_actor[],
    array['fisica', 'moral']::public.tipo_persona[],
    true,
    false,
    true,
    25
  )
on conflict (codigo) do nothing;

update public.tipos_documento
set activo = false
where codigo = 'predial_escritura';

-- Comprobantes de ingresos: un solo archivo con todos los recibos/estados de cuenta.
update public.tipos_documento
set descripcion = 'Sube un solo archivo con todos los recibos de nómina y estados de cuenta que comprueben los ingresos de los últimos 3 meses. Para fiador puede sustituirse por propiedad en garantía (pendiente de confirmar).'
where codigo = 'comprobante_ingresos';

update public.tipos_documento
set descripcion = 'Sube un solo archivo con los estados de cuenta de la empresa de los últimos 3 meses.'
where codigo = 'estados_cuenta_empresa';
