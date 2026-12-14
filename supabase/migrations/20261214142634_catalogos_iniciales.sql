-- Catálogos iniciales provisionales.
-- El checklist definitivo y el tabulador están pendientes de confirmación del cliente;
-- estos valores se cargan como base editable.

insert into public.tipos_documento (
  codigo,
  nombre,
  descripcion,
  roles_aplicables,
  tipos_persona_aplicables,
  obligatorio,
  requiere_extranjero,
  orden
)
values
  (
    'ine_pasaporte',
    'INE o pasaporte',
    'Identificación oficial vigente.',
    array['arrendador', 'inquilino', 'fiador']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    true,
    false,
    10
  ),
  (
    'predial_escritura',
    'Predial y escritura',
    'Comprobante de predial y escritura del inmueble.',
    array['arrendador']::public.rol_actor[],
    array['fisica', 'moral']::public.tipo_persona[],
    true,
    false,
    20
  ),
  (
    'documento_constitutivo',
    'Documento constitutivo de la empresa y del representante legal',
    'Aplica cuando el arrendador es persona moral.',
    array['arrendador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    30
  ),
  (
    'ine_representante_legal',
    'INE o pasaporte del representante legal',
    'Identificación oficial del representante legal de la persona moral.',
    array['arrendador', 'inquilino', 'fiador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    40
  ),
  (
    'comprobante_domicilio',
    'Comprobante de domicilio',
    'Comprobante reciente del domicilio actual.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    true,
    false,
    50
  ),
  (
    'comprobante_ingresos',
    'Comprobante de ingresos de los últimos 3 meses',
    'Recibos de nómina y estados de cuenta si tiene ingresos adicionales. Para fiador puede sustituirse por propiedad en garantía (pendiente de confirmar).',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    true,
    false,
    60
  ),
  (
    'propiedad_en_garantia',
    'Propiedad de inmueble en garantía',
    'Alternativa al comprobante de ingresos para fiador (pendiente de confirmar).',
    array['fiador']::public.rol_actor[],
    array['fisica']::public.tipo_persona[],
    false,
    false,
    70
  ),
  (
    'escritura_constitutiva',
    'Escritura constitutiva',
    'Aplica cuando el inquilino o fiador es persona moral.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    80
  ),
  (
    'escritura_representante_legal',
    'Escritura designando representante legal',
    'Aplica cuando el inquilino o fiador es persona moral.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    90
  ),
  (
    'estados_cuenta_empresa',
    'Comprobante de ingresos de los últimos 3 meses (estados de cuenta de la empresa)',
    'Estados de cuenta de la empresa.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    100
  ),
  (
    'constancia_situacion_fiscal',
    'Constancia de situación fiscal de la empresa',
    'Constancia de situación fiscal (CSF) de la persona moral.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['moral']::public.tipo_persona[],
    true,
    false,
    110
  ),
  (
    'forma_migratoria',
    'Forma migratoria',
    'Solo se solicita a inquilinos y fiadores extranjeros.',
    array['inquilino', 'fiador']::public.rol_actor[],
    array['fisica', 'moral']::public.tipo_persona[],
    true,
    true,
    120
  )
on conflict (codigo) do nothing;

-- Tabulador 2027 provisional.
-- Fuente: docs/costos 2027.xlsx.
-- Interpretación provisional: cada fila cubre (rango_renta_min, rango_renta_max].
-- Pendiente confirmar con el cliente: topes, IVA, vigencia y rentas mayores a 50,000.
insert into public.tabulador_poliza (
  tipo_inmueble,
  tipo_poliza,
  rango_renta_min,
  rango_renta_max,
  monto_poliza,
  vigente_desde
)
values
  -- Habitacional · Básica
  ('habitacional', 'basica', 0, 7000, 3100, date '2027-01-01'),
  ('habitacional', 'basica', 7000, 10000, 3750, date '2027-01-01'),
  ('habitacional', 'basica', 10000, 15000, 4250, date '2027-01-01'),
  ('habitacional', 'basica', 15000, 20000, 5300, date '2027-01-01'),
  ('habitacional', 'basica', 20000, 25000, 6500, date '2027-01-01'),
  ('habitacional', 'basica', 25000, 30000, 7700, date '2027-01-01'),
  ('habitacional', 'basica', 30000, 35000, 9100, date '2027-01-01'),
  ('habitacional', 'basica', 35000, 40000, 10500, date '2027-01-01'),
  ('habitacional', 'basica', 40000, 45000, 11900, date '2027-01-01'),
  ('habitacional', 'basica', 45000, 50000, 13200, date '2027-01-01'),
  -- Habitacional · Plus
  ('habitacional', 'plus', 0, 7000, 5100, date '2027-01-01'),
  ('habitacional', 'plus', 7000, 10000, 5750, date '2027-01-01'),
  ('habitacional', 'plus', 10000, 15000, 6250, date '2027-01-01'),
  ('habitacional', 'plus', 15000, 20000, 7300, date '2027-01-01'),
  ('habitacional', 'plus', 20000, 25000, 8500, date '2027-01-01'),
  ('habitacional', 'plus', 25000, 30000, 9700, date '2027-01-01'),
  ('habitacional', 'plus', 30000, 35000, 11100, date '2027-01-01'),
  ('habitacional', 'plus', 35000, 40000, 12500, date '2027-01-01'),
  ('habitacional', 'plus', 40000, 45000, 13900, date '2027-01-01'),
  ('habitacional', 'plus', 45000, 50000, 15200, date '2027-01-01'),
  -- Comercial · Básica
  ('comercial', 'basica', 0, 7000, 4700, date '2027-01-01'),
  ('comercial', 'basica', 7000, 10000, 5000, date '2027-01-01'),
  ('comercial', 'basica', 10000, 15000, 5300, date '2027-01-01'),
  ('comercial', 'basica', 15000, 20000, 5600, date '2027-01-01'),
  ('comercial', 'basica', 20000, 25000, 6600, date '2027-01-01'),
  ('comercial', 'basica', 25000, 30000, 7600, date '2027-01-01'),
  ('comercial', 'basica', 30000, 35000, 8900, date '2027-01-01'),
  ('comercial', 'basica', 35000, 40000, 10200, date '2027-01-01'),
  ('comercial', 'basica', 40000, 45000, 12100, date '2027-01-01'),
  ('comercial', 'basica', 45000, 50000, 13400, date '2027-01-01'),
  -- Comercial · Plus
  ('comercial', 'plus', 0, 7000, 7700, date '2027-01-01'),
  ('comercial', 'plus', 7000, 10000, 8000, date '2027-01-01'),
  ('comercial', 'plus', 10000, 15000, 8300, date '2027-01-01'),
  ('comercial', 'plus', 15000, 20000, 8600, date '2027-01-01'),
  ('comercial', 'plus', 20000, 25000, 9600, date '2027-01-01'),
  ('comercial', 'plus', 25000, 30000, 10600, date '2027-01-01'),
  ('comercial', 'plus', 30000, 35000, 11900, date '2027-01-01'),
  ('comercial', 'plus', 35000, 40000, 13200, date '2027-01-01'),
  ('comercial', 'plus', 40000, 45000, 15100, date '2027-01-01'),
  ('comercial', 'plus', 45000, 50000, 16400, date '2027-01-01')
on conflict do nothing;
