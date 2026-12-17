# Ajustes de captura y documentos (feedback cliente 2026-12)

## Alcance
- Celular obligatorio en captura del portal y en alta del panel para los tres actores.
- Arrendador: eliminar bloque "Información adicional (opcional)" (ingresos, otros ingresos, jefe inmediato y teléfono).
- Comprobantes de ingresos (`comprobante_ingresos` y `estados_cuenta_empresa`): permitir varios archivos y selección múltiple.
- Extranjeros (inquilino/fiador persona física): solicitar solo pasaporte; `ine_pasaporte` no aplica y `forma_migratoria` queda inactiva por ahora.
- Inquilino persona física con ocupación Independiente: solicitar `Constancia de situación fiscal actualizada` obligatoria.
- Fiador persona física: quitar motivo de cambio, personas que ocuparán y mascotas; selector de garantía Propiedad/Ingresos; Propiedad captura dirección y solicita Predial + Escritura(s); Ingresos conserva datos financieros y comprobante de ingresos.
- Mantener validación de autosave: los datos se guardan cuando el formulario es válido; cada documento se guarda al subirlo.

## Criterios
- La aplicabilidad de documentos se recalcula al cambiar extranjero, ocupación o tipo de garantía (tras autosave + refresh).
- La completitud del expediente (SQL y UI) respeta condiciones y todos los archivos de requisitos múltiples.
- Migración Supabase: `20261217120000_ajustes_captura_documentos.sql`.
