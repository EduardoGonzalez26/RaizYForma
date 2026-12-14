---
titulo: Alcance contratado vs plan actual — Fase 1
fecha: 2026-12-11
estado: Revisión interna
fuente: Contrato Fase 1
---

# Alcance contratado vs plan actual

## Base contratada

La Fase 1 incluye únicamente:

1. Un enlace por actor para arrendador, arrendatario y fiador u obligado solidario.
2. Formulario por actor en versión persona física o moral, usable en celular y computadora.
3. Carga de documentos al mismo expediente, según la lista del cliente.
4. Aceptación del aviso de privacidad antes de capturar datos.
5. CRM con estatus de póliza: incompleta, en investigación, aprobada o rechazada.
6. Descarga del paquete de datos y documentos con un botón.
7. Seguridad: cifrado, respaldos y registro de consultas.
8. Pruebas, ajustes y reuniones de avance incluidas.

Entrega: semana 3 desde el cumplimiento de las condiciones de inicio.

Excluye: investigación de crédito y rediseño del sitio web.

## Decisiones internas del 11 de diciembre

- Se descarta el envío automático por WhatsApp. WhatsApp se comparte manualmente desde el panel.
- Se mantiene el envío automático por correo.
- El plan se ajusta de seis a tres semanas.
- El resto del alcance se mantiene: tabulador, estatus adicionales, cierre híbrido, ficha PDF, MFA y rate limiting.

## Comparación

| Punto del contrato | Plan actual | Veredicto |
| --- | --- | --- |
| Enlace por actor | Enlaces tokenizados por actor, PF/PM y responsive. | Cumple. |
| Envío del enlace | Correo automático y WhatsApp manual. El contrato dice que el cliente envía el enlace. | Cumple parcialmente; el correo automático sigue siendo extra. |
| Formularios PF/PM | Formularios por rol y tipo de persona. | Cumple. |
| Alta del expediente | Datos básicos de propietario, inquilino y fiador; asesor, tipo de póliza, duración y fechas. | Datos adicionales al contrato. |
| Documentos | Checklist por actor y forma migratoria para extranjeros. | Cumple si el cliente entrega esa lista. |
| Aviso de privacidad | Incluido antes de la captura. | Cumple. |
| CRM | Panel con seis estatus y cierre híbrido. El contrato define cuatro estatus. | Extra de flujo; mantener los cuatro contractuales visibles y los demás como estados internos. |
| Paquete | ZIP con datos y documentos, más ficha PDF. | Cumple; la ficha PDF es un extra menor. |
| Seguridad | Cifrado, respaldos, auditoría, RLS, rate limiting y MFA. | Cumple; MFA y rate limiting son extras de implementación. |
| Pruebas y ajustes | Plan de tres semanas con demos y UAT. | Cumple el plazo, pero el plan sigue incluyendo extras. |
| Exclusión de investigación y rediseño | Fuera de Fase 1. | Cumple. |
| Fase 2 | Contrato, póliza y pagarés como visión futura. | Fuera de Fase 1. Correcto si no se implementa ahora. |

## Extras que se mantienen

- Envío automático por correo.
- Tabulador para calcular el monto de la póliza.
- Tipo de póliza, duración, fechas, periodo de gracia y asesor como datos de alta.
- Seis estatus y aprobación híbrida del expediente.
- Ficha PDF dentro del paquete.
- MFA para el personal y rate limiting.
- Preparación de Fase 2.

## Riesgos del plan de tres semanas

- El alcance contratado y los extras compiten por el mismo tiempo.
- Cualquier retraso en tabulador, checklist, aviso de privacidad o correo mueve la entrega.
- Si se prioriza la fecha, los extras deben salir a una entrega posterior.
- La aprobación híbrida y los seis estatus agregan pruebas y ajustes de CRM.

## Recomendación

- Mantener la fecha de la semana 3 con el alcance contratado como prioridad.
- Tratar los extras como alcance adicional: si no entran en la semana 3, se entregan después.
- Mostrar en el CRM los cuatro estatus del contrato y usar los estados adicionales solo como control interno.
- Confirmar el proveedor de correo en la primera semana.
- No abrir Fase 2 hasta cerrar la Fase 1.

## Decisión vigente

WhatsApp automático descartado; correo automático y demás extras se mantienen. El plan se ajusta a tres semanas con riesgo alto por carga de trabajo. Cualquier ajuste adicional se documenta antes de implementar.
