# Memoria del proyecto

## 2026-12-11 — Paso 1: fundación

- Stack: Next.js 16.5.1 (App Router, Turbopack), React 19.3.1, TypeScript, Tailwind 4.3.3, shadcn/ui (Base UI).
- Pruebas: Vitest 5 + Testing Library (jsdom) y Playwright 1.66 (chromium).
- Health: `GET /api/health` responde `{ status: "ok", service: "raiz-y-forma", timestamp }`.
- Home placeholder en `/` con metadata de Raíz y Forma.
- `.env.example` con placeholders de Supabase, Resend y URL pública. Sin secretos.
- Verificación 2026-12-11: lint, typecheck, Vitest (1/1), build y Playwright (2/2) en verde.
- Comandos: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
- Siguiente: Paso 2 — crear proyecto Supabase, migraciones del modelo v0.1, RLS y seeds.
- Pendientes del cliente: tabulador, checklist, aviso de privacidad y aprobador.

## 2026-12-11 — Tabulador 2027 recibido

- Archivo: `docs/costos 2027.xlsx` (una hoja, 10 rangos de renta × habitacional/comercial × básica/plus).
- Plus = básica + 2,000 (habitacional) y +3,000 (comercial), según las fórmulas del archivo.
- Pendiente confirmar con el cliente: topes de los rangos, renta > 50,000, IVA, vigencia 2027 y renovaciones.
- Supabase desbloqueado (2026-12-14): pendiente crear proyecto y cargar credenciales en `.env.local`; luego migraciones y seeds.

## 2026-12-14 — Paso 2: preparación de base de datos

- Clientes instalados: `@supabase/supabase-js`, `@supabase/ssr`; CLI `supabase` 3.6.0 como devDependency.
- `supabase init` hecho; config local con signup deshabilitado y site_url `http://localhost:3000`.
- Migraciones listas en `supabase/migrations/`: esquema (11 tablas, enums, RLS, triggers), catálogos provisionales (12 tipos de documento y 40 filas de tabulador) y bucket privado `documentos`.
- `.env.local` creado vacío; falta que el usuario cargue URL, anon, service_role y DB URL.
- Al cargar: aplicar con `db push --remote=<DB_URL> --yes`, verificar RLS y crear el primer usuario admin.

## 2026-12-14 — Paso 2 completado: Supabase + migraciones

- Proyecto Supabase creado (`ybfnmkuhswmcfaolqbab`, us-west-2), Postgres 17.12; credenciales en `.env.local` (ignorado).
- 3 migraciones aplicadas con `supabase db push --remote=... --yes` (CLI 3.6.0).
- 11 tablas con RLS activo, 15 políticas públicas y 4 de Storage; bucket privado `documentos` (10 MB; PDF/JPG/PNG/WEBP).
- Seeds: 12 `tipos_documento` y 40 filas de `tabulador_poliza` (2027 provisional).
- `calcular_monto_poliza` verificada con 7 casos. RLS probada de punta a punta: anon 401; perfil inactivo ve 0 catálogos; admin activo ve 12 tipos, 40 tabulador y 0 expedientes; usuario de prueba eliminado.
- Auth users: 0. Siguiente: crear usuario admin en dashboard, deshabilitar signups y activar su perfil; luego Paso 3 (login + panel).

## 2026-12-14 — Paso 3 completado: auth + panel base

- Usuario `admin@raizyforma.com` creado y perfil activado como `admin`.
- Clientes Supabase en `src/lib/supabase/{server,client,admin}.ts`; tipos generados en `database.types.ts`.
- `src/proxy.ts` refresca la sesión y protege `/panel/*` (redirige a `/panel/login`).
- Login con Server Action + `useActionState`; layout protegido con header, navegación, perfil, rol y logout.
- `/panel` redirige a `/panel/expedientes` (placeholder para el Paso 4).
- Verificación: lint, typecheck, Vitest 1/1, build y Playwright 4/4. Flujo real de login/logout y credenciales inválidas probado con usuario temporal (eliminado).
- Siguiente: Paso 4 — alta de expediente, actores y enlaces tokenizados.

## 2026-12-14 — Paso 4 completado: alta, actores y enlaces

- Migraciones nuevas: `crear_expediente_completo` (alta atómica de expediente + 3 actores + 3 enlaces) y `ahora()` (hora de BD para vigencias).
- Rutas: `/panel/expedientes` (lista), `/panel/expedientes/nuevo` (alta), `/panel/expedientes/[id]` (detalle y enlaces) y `/c/[token]` (validación del enlace; formulario en Paso 5).
- Enlaces: token aleatorio de 32 bytes en base64url, solo se guarda SHA-256; expira a 30 días; regenerar revoca el anterior; revocar lo invalida; copiar y WhatsApp manual con registro en `enlaces_captura`/`notificaciones`.
- Seguridad: los tokens solo se muestran al generarse; tras el alta se navega con carga completa para no dejarlos en el DOM (Cache Components conserva rutas ocultas).
- Next 16: las páginas que crean cliente Supabase llaman `await io()` antes para evitar `Date.now()` en prerender; las vigencias usan `ahora()` de la BD.
- Verificación: lint, typecheck, Vitest 5/5, build, Playwright 5/5 y flujo real completo con usuario/expediente temporales (alta, portal válido, revocar y regenerar). Datos de prueba eliminados; solo queda el admin.
- Nota: el warning de hidratación en los e2e viene de una extensión del navegador (`bis_skin_checked`), no del código.
- Siguiente: Paso 5 — portal de captura del actor (aviso de privacidad, formularios PF/PM y autosave).

## 2026-12-14 — Paso 5 completado: portal de captura

- Portal `/c/[token]`: aviso de privacidad provisional `v0.1-preliminar-2026-12` con aceptación obligatoria antes de capturar; guarda `aviso_privacidad_aceptado_at`/`version` y auditoría.
- Formularios por rol/tipo: arrendador (contacto, datos del arrendador, inmueble y otros), inquilino/fiador PF (general, financieros, 3 referencias y extranjero) y PM (general y extranjero). El resto vive en `actores.datos` JSONB.
- Validación Zod cliente + servidor (`src/lib/validations/captura.ts`); autosave con debounce de 1.2 s y botón “Guardar cambios”; estado visible; al recargar persisten los datos.
- El arrendador actualiza `expedientes.tipo_inmueble`, `monto_renta` y recalcula `monto_poliza` con `calcular_monto_poliza` (probado: comercial/básica 20,000 → 5,600).
- Las acciones del portal validan el token en servidor con `service_role` y `ahora()`; no confían en IDs del cliente; auditan aceptación y guardado.
- Verificación: lint, typecheck, Vitest 12/12, build, Playwright 5/5 y flujo real completo con usuario/expediente temporales (aviso, arrendador PM con autosave/recarga/recálculo, inquilino PF con referencias/extranjero/validación). Datos temporales eliminados.
- Pendiente del cliente: texto legal final del aviso de privacidad y checklist definitivo de documentos.
- Siguiente: Paso 6 — carga de documentos, checklist y revisión.

## 2026-12-14 — Paso 6 completado: documentos

- Migración: `documentos.nombre_archivo` y `documentos.nota_revision`.
- Checklist por actor según rol, tipo de persona y `extranjero` (`aplicaDocumento` sobre `tipos_documento`).
- Portal `/c/[token]`: sección Documentos con subida al bucket privado `documentos` (10 MB; PDF/JPG/PNG/WEBP), validación por firma binaria, reemplazo, URLs firmadas de 5 min, estados y nota de corrección.
- Panel `/panel/expedientes/[id]/documentos`: revisión por actor; validar o marcar por corregir con nota; URLs firmadas de 15 min; enlace desde el detalle.
- Auditoría de subir/reemplazar/revisar; al reemplazar se conserva el archivo anterior y se registra `archivo_path_anterior`.
- Verificación: lint, typecheck, Vitest 22/22, build, Playwright 5/5 y flujo real completo con datos temporales (PDF/PNG, archivo inválido rechazado, reemplazo, URL firmada, validar, por corregir con nota y corrección desde el portal). Datos y archivos temporales eliminados.
- Siguiente: Paso 7 — estatus/CRM, historial, auditoría y cierre del flujo.

## 2026-12-14 — Fix: límite de subida de archivos

- Causa: las Server Actions de Next limitan el cuerpo a 1 MB por defecto; los documentos reales mayores a 1 MB se rechazaban antes de llegar a la validación de 10 MB.
- Fix: `experimental.serverActions.bodySizeLimit = "12mb"` en `next.config.ts` (10 MB + overhead multipart), pre-check de tamaño en el cliente (`documentos-actor.tsx`) y logs de error de Storage/BD en `subirDocumento`.
- Verificación: subida de PDF de 2 MB correcta y URL firmada con el tamaño completo; archivo de 11 MB rechazado en cliente con mensaje claro; Playwright 6/6 (5 smoke + regresión de subida grande). Datos y archivos temporales eliminados.

## 2026-12-14 — Paso 7 completado: estatus, CRM, historial, notas y filtros

- Migración `estatus_crm`: funciones `expediente_esta_completo`, `recalcular_estatus_expediente` y `cambiar_estatus_expediente` (transiciones inválidas rechazadas; historial y auditoría con nota vía `app.nota_estatus`).
- Completitud provisional: 3 actores con aviso de privacidad aceptado + todos los documentos obligatorios aplicables en estado recibido o validado.
- Automático: `recibiendo_informacion` → `en_revision` con la primera actividad; → `completo_por_aprobar` al completar; `completo_por_aprobar`/`listo_para_investigacion` → `en_revision` si falta un documento o queda por corregir. Se recalcula tras aceptar aviso, guardar captura, subir/reemplazar o revisar documentos.
- Manual: `completo_por_aprobar` → `listo_para_investigacion` → `en_investigacion` → `aprobado`/`observado`; `observado` → `en_revision` (con recálculo posterior).
- CRM: 4 estatus contractuales visibles (Incompleta, En investigación, Aprobada, Rechazada) + estatus interno como control; filtros por folio y estatus contractual; acciones de estatus con nota; notas internas editables; historial de estatus en el detalle.
- Verificación: lint, typecheck, Vitest 24/24, build y flujo real completo con datos temporales (8 documentos, 3 avisos, transiciones automáticas y manuales, observar/reabrir, historial, notas y filtros). Datos y archivos temporales eliminados; expediente y documentos del usuario intactos.
- Siguiente: Paso 8 — paquete ZIP + ficha PDF y correo transaccional con Resend.

## 2026-12-14 — Paso 8 completado: paquete ZIP/PDF y correo con Resend

- Paquete: página `/panel/expedientes/[id]/paquete` y descarga `/panel/expedientes/[id]/paquete/descargar` (solo personal activo). ZIP con `ficha.pdf` (pdf-lib), `datos.json`, `historial_estatus.json` y documentos vigentes; omite tokens/rutas internas; registra `incidencias.txt` si falta un archivo y audita `descargar_paquete`.
- Correo: `src/lib/email.ts` con Resend y plantilla HTML/texto; `EMAIL_FROM` con fallback `onboarding@resend.dev`. En el alta se envía un correo por actor y se registra en `notificaciones` + `enlaces_captura`; el panel muestra el estado y el último correo por actor.
- Botón “Enviar/Reenviar por correo” en cada actor: rota el enlace, envía y devuelve estado; si falta configuración no revoca el enlace y muestra error.
- Verificación: lint, typecheck, Vitest 30/30, build y flujo real con datos temporales (descarga del ZIP, ficha PDF, datos/documentos, bloqueo sin sesión, auditoría y manejo de correo sin configurar). Datos temporales eliminados; expediente y 9 documentos del usuario intactos.
- Pendiente para correo real: agregar `RESEND_API_KEY` y `EMAIL_FROM` en `.env.local` (dominio verificado en Resend o `onboarding@resend.dev` para prueba).
- Siguiente: Paso 9 — hardening final, rate limiting/MFA, deploy en Railway y UAT.

## 2026-12-14 — Ajustes de formularios y catálogo (feedback del cliente)

- Alta: checkbox “¿El expediente tiene asesor?”; los campos de asesor solo se muestran y se marcan requeridos al activarlo.
- Portal: datos de cónyuge ocultos si el estado civil está vacío o es soltero; CLABE agrupada de 4 en 4 (se guarda sin espacios); montos con formato MXN (`$10,000`); tiempos de vivir ahí y antigüedad con fecha inicio/fin o “Hasta la actualidad”, guardando la duración calculada.
- Catálogo: `predial_escritura` desactivado; nuevos documentos obligatorios `predial` y `escritura` para arrendador. Comprobantes de ingresos (PF y PM) en un solo archivo con recomendación visible de iLovePDF (`https://www.ilovepdf.com/merge_pdf`).
- Verificación: lint, typecheck, Vitest 42/42, build y prueba real temporal en puerto 3100 (asesor, cónyuge dinámico, CLABE, moneda, fechas/duración, catálogo e iLovePDF). Datos temporales eliminados; los expedientes del usuario intactos.
- Nota: los documentos combinados `predial_escritura` ya subidos dejan de mostrarse; hay que subir Predial y Escritura por separado.

## 2026-12-15 — Respuestas del cliente: tabulador 2027

- Rangos confirmados como intervalos `(min, max]`: `$0–$7,000`, `$7,000.01–$10,000`, etc.; no mostrar "Hasta".
- Montos de la tabla sin IVA; no se suma 16%. Etiquetas de plataforma y ficha PDF actualizadas a "sin IVA".
- Vigencia desde 2027-01-01 para pólizas nuevas y renovaciones; no se aclara en la plataforma.
- Renta mensual en MXN confirmada.
- Pendiente del cliente: tarifa para rentas mayores a $50,000 (la enviarán). Hasta entonces `calcular_monto_poliza` devuelve `null` y no se aplica el último renglón como fallback.
- Microcopy: cambios de etiquetas "sin IVA" y rangos `(min, max]` sin "Hasta" solicitados en panel, ficha PDF y formularios; su aplicación no está verificada en este registro.

## 2026-12-15 — Favicon e iconos de app con el símbolo de Raíz y Forma

- Generados con sharp desde el símbolo del logo stacked (recorte superior, trim sobre blanco, centrado en cuadrado blanco con ~9% de margen, sin texto): `src/app/icon.png` (512x512), `src/app/apple-icon.png` (180x180) y `src/app/favicon.ico` multi-tamaño (16/32/48, PNG incrustado). No se tocó `layout.tsx`.
- Verificación: `file` OK, lint, typecheck, Vitest 42/42, build; HTML servido incluye `/favicon.ico?...`, `/icon.png?...` y `/apple-icon.png?...` y los tres responden 200.
- Nota: si el navegador conserva el favicon anterior, hacer recarga forzada o limpiar caché del sitio.
