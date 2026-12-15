# SECURITY.md — Seguridad

> Estado: Borrador | Versión: 0.1 | Owner: [COMPLETAR]

## 1. Alcance
- Sistemas incluidos: [COMPLETAR]
- Datos tratados: [públicos | internos | personales | sensibles]
- Entornos: local, staging, producción.

## 2. Principios
- Secure by default y mínimo privilegio.
- Validar en los límites; no confiar en el cliente.
- Fallar de forma segura, sin filtrar detalles internos.
- Trazabilidad sin datos sensibles.

## 3. Autenticación y autorización
| Control | Implementación | Estado |
|---|---|---|
| Identidad | [COMPLETAR] | [COMPLETAR] |
| Hash de contraseñas | [Argon2/bcrypt] | [COMPLETAR] |
| Sesiones/tokens | [COMPLETAR] | [COMPLETAR] |
| MFA | [COMPLETAR] | [COMPLETAR] |
| Roles y permisos | [COMPLETAR] | [COMPLETAR] |

- Autorización validada en cada endpoint, no solo en la UI.
- Protección contra fuerza bruta y credential stuffing.

## 4. Secretos
- Solo en variables de entorno o gestor de secretos.
- Nunca commitear `.env`, claves ni certificados.
- `.env.example` con valores ficticios.
- Rotar ante incidentes. Separar credenciales por entorno.

## 5. Datos
| Dato | Clasificación | Almacenamiento | Retención | Acceso |
|---|---|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

- TLS en tránsito; cifrado en reposo cuando aplique.
- Minimizar recolección; permitir borrado/exportación si aplica.
- Sin datos reales en tests.

## 6. API y backend
- Validar y sanitizar entradas; consultas parametrizadas.
- Rate limiting en endpoints sensibles.
- CORS con orígenes explícitos.
- Headers: CSP, HSTS, X-Content-Type-Options.
- Sin stack traces en producción. Límites de tamaño en cargas.

## 7. Frontend
- Escapar contenido dinámico (XSS).
- Evitar `dangerouslySetInnerHTML` sin sanitizar.
- No guardar tokens sensibles en `localStorage` si hay alternativa.
- CSRF cuando use cookies. Validar redirecciones.
- Sin claves privadas en el bundle.

## 8. Dependencias e infraestructura
- Lockfile y versiones fijas.
- Auditar dependencias antes de release.
- Revisar licencias y mantenimiento.
- Accesos limitados a paneles; backups cifrados y probados.

## 9. Seguridad de IA
- Input del usuario no confiable; separar instrucciones de datos.
- Limitar herramientas y permisos del agente.
- No enviar secretos ni datos personales al modelo.
- Validar salidas antes de ejecutarlas.

## 10. Modelo de amenazas
| Activo | Amenaza | Superficie | Mitigación | Estado |
|---|---|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 11. Auditoría
- Estática por fases y verificación independiente.
- Pentesting solo en entornos autorizados.
- Clasificar hallazgos: confirmado / por validar / descartado.
- Re-ejecutar tras corregir.

## 12. Incidentes
- Detección → triaje → contención → erradicación → recuperación → postmortem.
- Documentar timeline, impacto y causa raíz. No ocultar incidentes.

## 13. Checklist pre-release
- [ ] Secretos fuera del repo y rotados si hubo exposición.
- [ ] Auth y permisos revisados.
- [ ] Entradas validadas en todos los endpoints.
- [ ] Rate limiting, CORS y headers activos.
- [ ] Dependencias auditadas.
- [ ] Logs sin información sensible.
- [ ] Auditoría ejecutada si aplica.
- [ ] Rollback y respuesta a incidentes definidos.
