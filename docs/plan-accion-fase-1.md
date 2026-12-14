---
titulo: Plan de acción Fase 1 — Portal de expedientes
fecha: 2026-12-11
estado: En definición
base: Reglas de Negocio v1.1
---

# Plan de acción Fase 1

## Método de trabajo

Recorremos las Reglas de Negocio página por página. En cada página cerramos:

1. Regla confirmada con Raíz y Forma.
2. Módulo o pantalla que la implementa.
3. Datos, campos y validaciones.
4. Permisos y visibilidad.
5. Estructura interna que se prepara desde ahora.
6. Pendientes o decisiones que dependen del cliente.

Nada se implementa hasta cerrar la página. La estructura técnica se documenta en `docs/estructura-interna.md` y se ajusta con cada decisión.

## Mapa página por página

| Página | Contenido | Módulo | Preparar ahora | Fase |
| --- | --- | --- | --- | --- |
| 1–2 | Portada, guía de lectura e índice | — | Nada funcional. Solo control de versiones. | — |
| 3 | Contexto y objetivo | Criterios de éxito | Métricas de aceptación y definición de terminado. | F1 |
| 4 | Actores y roles | Roles, permisos y accesos | Modelo de actores, asesor, enlaces tokenizados y matriz de permisos. | F1 |
| 5 | Flujo de la Fase 1 | Alta, captura, revisión, paquete y cierre | Orquestación, envío de ligas (WhatsApp manual, correo automático) y máquina de estatus. | F1 |
| 6 | Reglas de organización | Expediente, datos, póliza y tabulador | Modelo de datos v0.1, formularios PF/PM y catálogos de póliza. | F1 captura; F2 cálculo |
| 7 | Documentos y estatus | Checklist por actor y estatus híbrido | Catálogo de documentos, forma migratoria y transiciones automáticas. | F1 |
| 8 | Cierre del expediente | Reemplazos, investigación y conservación | Auditoría, bloqueo por aprobación y reglas de retención. | F1 |
| 9 | Visión de la Fase 2 | Contrato, póliza y pagarés | Registro de plantillas, cláusulas y datos de firma. | F2 |
| 10 | Seguridad y privacidad | RLS, archivos, accesos y respaldos | Controles mínimos, URLs firmadas y aviso de privacidad. | F1 |
| 11 | Responsabilidades y tiempos | Aportaciones y calendario | Plan S1–S3, checklist de kickoff y dependencias del cliente. | F1 |
| 12 | Límites y decisiones abiertas | Alcance y pendientes | Backlog de exclusiones y decisiones por cerrar. | F1/F2 |
| 13 | Próximos pasos | Arranque y aprobación | Checklist de firma, accesos y primera demo. | F1 |

## Orden de trabajo

1. **Páginas 4 y 5.** Cerrar actores, accesos, alta, envío de ligas y flujo operativo.
2. **Páginas 6 y 7.** Cerrar modelo de datos, formularios, documentos, estatus y tabulador.
3. **Páginas 8 y 10.** Cerrar reemplazos, auditoría, seguridad y privacidad.
4. **Páginas 9, 11, 12 y 13.** Cerrar límites de F2, calendario, decisiones abiertas y arranque.
5. **Implementación.** Ejecutar S1–S3 del plan interno con la estructura ya validada.

## Estructura interna que se prepara

- Modelo de datos v0.1 en `docs/estructura-interna.md`.
- Catálogo de actores: arrendador, inquilino y fiador, en persona física o moral.
- Asesor como dato del expediente; no se asume acceso al portal hasta que el cliente lo defina.
- Enlaces personales por actor, con token hasheado, vencimiento y revocación.
- Expediente con tipo de inmueble, tipo de póliza, duración, fechas y tabulador.
- Checklist de documentos por actor, incluida la forma migratoria para extranjeros.
- Máquina de estatus con cierre híbrido: completo automático y aprobación de Raíz y Forma.
- Envío automático por correo y compartición manual por WhatsApp, con registro de envíos y reenvíos.
- Auditoría de accesos, cambios, descargas y transiciones.
- Separación entre Fase 1 (captura y expediente) y Fase 2 (documentos y firma).

## Pendientes del cliente

| Tema | Qué se necesita | Impacto |
| --- | --- | --- |
| Tabulador de póliza | Reglas y montos por renta, tipo de renta y tipo de póliza. | Cálculo del monto de póliza. |
| Correo | Cuenta o proveedor de correo transaccional. | Envío automático de ligas. |
| Aprobación | Persona o rol que da la aprobación final del expediente. | Cierre híbrido. |
| Checklist | Lista definitiva y campos obligatorios por actor. | Formularios y completitud. |
| Fiador persona moral | Confirmar si se permite. | Formulario y documentos. |
| Aviso de privacidad | Texto legal final. | Portal de captura. |
| Histórico | Si se migran expedientes actuales en Excel. | Alcance adicional. |

## Criterio de avance

Una página se considera cerrada cuando sus reglas están escritas, sus datos y permisos están identificados y no queda una decisión del cliente que cambie el modelo. La implementación puede esperar; la estructura interna no.
