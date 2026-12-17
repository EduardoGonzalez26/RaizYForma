---
titulo: Estructura interna — Portal de expedientes
fecha: 2026-12-11
estado: v0.1 aplicada en Supabase (2026-12-14)
version: 0.1
---

# Estructura interna

## Stack

- Next.js App Router + React + TypeScript.
- Tailwind CSS + shadcn/ui.
- Supabase: Postgres, Storage y Auth del personal.
- Railway para staging y producción.
- Vitest para reglas y Playwright para flujos críticos.
- Migraciones versionadas con Supabase CLI.

## Módulos

1. Portal de captura por actor, con enlace tokenizado.
2. Panel administrativo de Raíz y Forma.
3. Gestión de documentos y checklist.
4. Paquete de investigación (ZIP + ficha PDF).
5. Envío de ligas: correo automático y WhatsApp manual.
6. Auditoría e historial de estatus.

## Roles y permisos

| Rol | Acceso | Alcance |
| --- | --- | --- |
| Personal de Raíz y Forma | Supabase Auth | Todos los expedientes, según rol interno. |
| Arrendador | Enlace personal | Solo sus datos y documentos. |
| Inquilino PF/PM | Enlace personal | Solo sus datos y documentos. |
| Fiador PF/PM | Enlace personal | Solo sus datos y documentos. |
| Asesor | Por definir | Hoy es un dato del expediente, no un usuario. |
| Proveedor de investigación | Fuera del portal | Recibe el paquete por el canal actual. |

Reglas: un actor no ve a otro actor del mismo expediente; el personal autorizado ve el expediente completo; el asesor no obtiene acceso hasta que Raíz y Forma lo defina.

Implementación: el personal entra con Supabase Auth y RLS (`is_staff()` / `is_admin()`); los actores no tienen sesión, el servidor valida su token y opera con `service_role`. `anon` no tiene permisos sobre las tablas del negocio. El bucket `documentos` es privado.

## Modelo de datos v0.1

### profiles

Personal de Raíz y Forma.

- id, user_id, nombre, correo, rol, activo, created_at.

### asesores

Catálogo de asesores externos.

- id, nombre, celular, correo, activo, notas.

### expedientes

- id, folio único.
- asesor_id.
- tipo_inmueble: habitacional o comercial.
- tipo_poliza: básica o plus.
- duracion_meses.
- fecha_inicio, fecha_terminacion, fecha_firma, periodo_gracia_dias.
- monto_renta, monto_poliza.
- estatus, notas.
- created_by, created_at, updated_at.

El expediente se abre con nombre, celular y correo del propietario, del inquilino y del fiador; esos datos viven en `actores`. Los demás datos los completa cada actor desde su enlace.

### actores

- id, expediente_id.
- rol: arrendador, inquilino o fiador.
- tipo_persona: física o moral.
- nombre o razón social, celular, correo.
- datos: JSONB con la información particular del perfil.
- extranjero: booleano.
- aviso_privacidad_aceptado_at, aviso_privacidad_version.
- created_at, updated_at.

En el alta se crean los registros de propietario, inquilino y fiador con sus datos de contacto y se habilitan sus enlaces.

Los formularios de arrendador, inquilino PF, inquilino PM y fiador comparten la tabla de actores y cambian por rol, tipo de persona y reglas de validación.

Implementación: el portal captura `nombre`, `celular`, `correo`, `extranjero` y el resto en `datos` JSONB. El aviso de privacidad (versión provisional `v0.1-preliminar-2026-12`) se acepta antes de capturar y se guarda fecha/versión. El arrendador actualiza `tipo_inmueble`, `monto_renta` y recalcula `monto_poliza` con el tabulador.

Ajustes de captura: en el alta el asesor es opcional y sus campos solo se muestran al marcar “¿El expediente tiene asesor?”. Los datos de cónyuge solo se muestran si el estado civil es distinto de soltero o vacío. La CLABE se agrupa de 4 en 4 y se guarda sin espacios; los montos se capturan con formato MXN y se guardan limpios. Los tiempos (`tiempo_viviendo`, `antiguedad`) capturan fecha de inicio y fin o “Hasta la actualidad” y guardan el texto calculado junto con `*_inicio` y `*_fin`.

### documentos

- id, actor_id, tipo_documento_id.
- archivo_path, mime, tamano_bytes, hash, nombre_archivo.
- estado: pendiente, recibido, por corregir o validado.
- nota_revision.
- reviewed_by, reviewed_at, created_at.

### tipos_documento

Catálogo parametrizable.

- id, código, nombre.
- roles_aplicables, tipos_persona_aplicables.
- obligatorio.
- requiere_extranjero.
- condicion: `no_extranjero`, `ocupacion_independiente`, `fiador_propiedad`, `fiador_ingresos` o null.
- permite_multiples (varios archivos por requisito).
- activo.

La forma migratoria queda inactiva por ahora; a extranjeros (inquilino/fiador persona física) se les solicita solo `pasaporte`.

Implementación: el checklist aplicable se calcula por rol, tipo de persona, `extranjero` y datos del actor (`ocupacion`, `garantia_tipo`). Los archivos viven en el bucket privado `documentos` con ruta `expediente_id/actor_id/tipo_documento_codigo/uuid.ext`; el servidor valida el formato por firma binaria y el límite de 10 MB; las descargas usan URLs firmadas. Al reemplazar se actualiza el registro, se conserva el archivo anterior y se registra su ruta en auditoría. El personal marca cada documento como `validado` o `por_corregir` con nota.

Catálogo vigente: el arrendador sube `predial` y `escritura` por separado (`predial_escritura` quedó inactivo). El inquilino persona física independiente sube `constancia_situacion_fiscal_independiente`. El fiador persona física elige garantía: `propiedad` (dirección + `predial` y `escritura`) o `ingresos` (`comprobante_ingresos`). Los comprobantes de ingresos (`comprobante_ingresos` y `estados_cuenta_empresa`) permiten varios archivos y selección múltiple.

### enlaces_captura

- id, actor_id.
- token_hash, expira_at, revoked_at, last_used_at.
- canal: correo (automático) o whatsapp (registro manual).
- sent_at, created_at.

El token se guarda hasheado; nunca se almacena en claro.

Implementación: hash SHA-256, expiración de 30 días y revocación del enlace anterior al regenerar. El token en claro solo se muestra al generarlo; el portal valida en servidor con `service_role` y la hora de la BD (`ahora()`). El alta usa la RPC transaccional `crear_expediente_completo` (expediente + 3 actores + 3 enlaces) y calcula `monto_poliza` con el tabulador.

### historial_estatus

- id, expediente_id.
- estatus_anterior, estatus_nuevo.
- nota, user_id, created_at.

### auditoria

- id, acción, entidad, entidad_id.
- actor_tipo, actor_id.
- ip, user_agent, metadata.
- created_at.

### notificaciones

- id, actor_id, canal, destinatario.
- plantilla, estado, provider_message_id.
- sent_at, error, created_at.

### tabulador_poliza

- id, tipo_inmueble, tipo_poliza.
- rango_renta_min, rango_renta_max.
- monto_poliza.
- vigente_desde, vigente_hasta.

Seed 2027 aplicado (40 filas). Rangos confirmados como intervalos `(min, max]` (p. ej. `$0–$7,000`, `$7,000.01–$10,000`); no mostrar "Hasta". Montos de la tabla sin IVA (no se suma 16%); etiquetas de plataforma y ficha PDF como "sin IVA". Vigencia desde 2027-01-01 para pólizas nuevas y renovaciones (no se aclara en la plataforma). Renta mensual en MXN confirmada. Pendiente del cliente: tarifa para rentas mayores a $50,000 (la enviarán); hasta entonces `calcular_monto_poliza` devuelve `null` y no aplica el último renglón como fallback.

### Fase 2

- plantillas_documento: tipo, variante, versión, contenido, activo.
- documentos_generados: expediente_id, tipo, versión, archivo_path, hash, estado_firma.

## Máquina de estatus

1. Recibiendo información.
2. En revisión.
3. Completo, por aprobar (automático al cumplir el checklist).
4. Listo para investigación (aprobación de Raíz y Forma).
5. En investigación.
6. Aprobado u observado.

Los reemplazos de documentos se permiten hasta la aprobación final. Todo cambio queda en historial y auditoría.

Implementación: el enum `estatus_expediente` separa `aprobado` y `observado` (7 valores internos) y se mapea a los 4 estatus contractuales: incompleta (recibiendo_informacion, en_revision, completo_por_aprobar, listo_para_investigacion), en investigación (en_investigacion), aprobada (aprobado) y rechazada (observado). Un trigger registra automáticamente cada transición en `historial_estatus`; la nota opcional se pasa con `app.nota_estatus`.

Completitud y transiciones: `expediente_esta_completo` exige 3 actores con aviso de privacidad aceptado y todos los documentos obligatorios aplicables en estado recibido o validado. `recalcular_estatus_expediente` mueve automáticamente recibiendo_informacion → en_revision con la primera actividad; recibiendo_informacion/en_revision → completo_por_aprobar al completar; y completo_por_aprobar/listo_para_investigacion → en_revision si falta algo o hay un documento por corregir. Se recalcula tras aceptar aviso, guardar captura, subir/reemplazar o revisar documentos. Las transiciones manuales (`cambiar_estatus_expediente`) permiten completo_por_aprobar → listo_para_investigacion, listo_para_investigacion → en_investigacion, en_investigacion → aprobado/observado y observado → en_revision (con recálculo posterior). Todo cambio queda en `historial_estatus` y `auditoria`.

Regla de completitud provisional basada en el checklist actual; se ajusta cuando el cliente confirme la lista definitiva de documentos.

## Rutas previstas

| Ruta | Uso |
| --- | --- |
| `/c/[token]` | Captura del actor. |
| `/c/[token]/documentos` | Carga y consulta de sus documentos. |
| `/panel/login` | Acceso del personal. |
| `/panel/expedientes` | Listado y filtros. |
| `/panel/expedientes/nuevo` | Alta del expediente. |
| `/panel/expedientes/[id]` | Detalle, actores, estatus y notas. |
| `/panel/expedientes/[id]/documentos` | Revisión de documentos. |
| `/panel/expedientes/[id]/paquete` | Página del paquete de investigación. |
| `/panel/expedientes/[id]/paquete/descargar` | Generación y descarga del ZIP (ficha PDF + datos + documentos). |
| `/api/health` | Salud del servicio. |

## Notificaciones

- Al dar de alta un actor se genera su enlace. El sistema lo envía por correo y Raíz y Forma lo comparte por WhatsApp.
- Raíz y Forma puede reenviar o revocar el enlace.
- Todo envío, reenvío y error de correo queda registrado; la compartición por WhatsApp se registra manualmente.

Implementación: correo con Resend (`RESEND_API_KEY`, `EMAIL_FROM`). El alta envía un correo por actor; “Enviar/Reenviar por correo” rota el enlace y registra la notificación. El paquete incluye `ficha.pdf`, `datos.json`, `historial_estatus.json` y los documentos vigentes; se genera en `/panel/expedientes/[id]/paquete/descargar` y audita la descarga.

## Decisiones abiertas

- Tabulador de póliza.
- Proveedor de correo transaccional.
- Rol interno que aprueba el expediente.
- Checklist definitivo por actor.
- Fiador persona moral.
- Texto del aviso de privacidad.
- Migración de expedientes históricos.
- Definición de asesor con o sin acceso al portal.
