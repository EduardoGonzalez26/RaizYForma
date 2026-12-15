# Tabulador — vista y edición

## Alcance
- Sección `/panel/tabulador` para personal activo; edición solo para `admin`.
- Pestañas de inmueble `Habitacional | Comercial | Todos`; `Habitacional` es el
  valor por defecto si falta o es inválido. URL: `inmueble=comercial|todos`
  (Habitacional se omite); `q` se conserva al cambiar de pestaña.
- Sin filtro de tipo de póliza: la vista compara Básica y Plus por rango de
  renta. Si ambos conjuntos de pares `(rango_renta_min, rango_renta_max)`
  coinciden, se muestra tabla alineada (Rango | Póliza Básica | Póliza Plus) y
  tarjetas por rango en móvil; si difieren o falta una póliza, se usa un
  fallback de dos listas por póliza (`grid` de 1 columna en móvil, 2 en `lg`).
  Con `Todos` se muestran secciones separadas por inmueble.
- Vigencia general por inmueble visible (la más frecuente; desempate por fecha
  más reciente y luego abierta) como píldora en la cabecera de sección. Solo se
  muestra la vigencia por celda/tarjeta cuando difiere de la general.
- Buscador/simulador (`q` en URL) con debounce de 300 ms, Enter y botón limpiar.
  - `interpretarConsultaTabulador`: formatos monetarios/numéricos claros
    (`18500`, `$18,500`, `18,500.00`, `$ 18500`) son MONTO; un año de 4 dígitos
    sin formato (1900–2100, ej. `2027`) es TEXTO para filtrar por vigencia.
  - MONTO no filtra/oculta filas en servidor: devuelve todas las tarifas del
    inmueble visible; el cliente resalta las filas cuyo rango `(min, max]`
    contiene la renta y muestra resumen con montos reales de Básica/Plus,
    total con IVA 16% solo como referencia y aviso si falta tarifa o póliza.
  - TEXTO filtra en servidor por inmueble, póliza, rango, vigencia o monto, sin
    distinguir acentos/mayúsculas y por términos separados por espacio.
- Nota única de montos: `Montos en MXN sin IVA · Rangos (mín, máx]` junto al
  contador de resultados. Rangos en formato `$0.00–$7,000.00` (sin "Hasta").
- Edición admin en diálogo modal accesible (`role="dialog"`, `aria-modal`,
  Escape, clic fuera, foco inicial y retorno, scroll bloqueado) con título
  `Editar Póliza <tipo> · <rango> · <inmueble>`, nota de alcance del cambio y
  los mismos campos/payload/validaciones de `actualizarTarifa`. Sin alta/baja ni
  exportación. Éxito: cierre, `router.refresh()` y confirmación `role="status"`.
- Limpieza desde "Sin resultados": limpia `q` y vuelve al inmueble por defecto
  (`Habitacional`). Vacío real sin tarifas registradas no ofrece limpieza.

## Fuera de alcance
- Alta/baja de tarifas, edición masiva, historial visible y exportación CSV/PDF.
- Cálculo o guardado de IVA: el total con IVA 16% es solo referencia visual.

## Criterios de aceptación
- Operador ve solo lectura; admin edita y ve confirmación o error claro sin
  perder el formulario ante error del servidor.
- Validación de rangos (`max > min`), montos ≥ 0, fechas válidas y sin traslapes
  en el mismo tipo/póliza/vigencia (reglas y Server Action sin cambios).
- Cambios persisten en Supabase, se auditan (`actualizar_tabulador`) y refrescan
  la vista.
- Búsqueda/pestaña se reflejan en la URL y sobreviven recarga; estados vacío
  real y sin resultados con limpieza.
- Server Action valida sesión, perfil activo, rol admin y datos; RLS sigue activa.

## Verificación
- Vitest: helpers puros (consulta, filtro, comparativa/fallback, vigencia
  general, simulación, IVA referencia), componente (pestañas/URL, debounce,
  simulador, resaltado, vigencia, permisos, diálogo, validación cliente, error
  servidor, cierre/Escape/foco).
- Playwright smoke: `/panel/tabulador` redirige al login sin sesión.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
