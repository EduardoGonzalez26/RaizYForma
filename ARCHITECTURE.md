# ARCHITECTURE.md — Arquitectura técnica

> Estado: Borrador | Versión: 0.1 | Owner: [COMPLETAR]

## 1. Resumen
- Sistema: [COMPLETAR]
- Propósito: [COMPLETAR]
- Estado: [Prototipo | MVP | Producción]
- Repositorio: [COMPLETAR]
- Volumen esperado: [COMPLETAR]

## 2. Principios y restricciones
- Principios: [simplicidad, modularidad, seguridad]
- Restricciones técnicas: [COMPLETAR]
- Restricciones de negocio: [COMPLETAR]

## 3. Contexto (C4 N1)
```text
[Usuario] -> [Sistema] -> [Servicio externo]
```

## 4. Contenedores (C4 N2)
| Contenedor | Responsabilidad | Tecnología | Depende de |
|---|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 5. Módulos
| Módulo | Responsabilidad | Expone | Depende de |
|---|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

- Límites: [qué puede importarse entre sí y qué no]

## 6. Stack
| Capa | Tecnología | Versión | Motivo |
|---|---|---|---|
| Frontend | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Backend | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Base de datos | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Auth | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Infraestructura | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 7. Flujo de datos
1. [Paso principal]
2. [Paso principal]
3. [Paso principal]

### Datos sensibles
- [qué se almacena, dónde y con qué protección]

## 8. APIs y contratos
| API / Evento | Método | Entrada | Salida | Auth |
|---|---|---|---|---|
| [COMPLETAR] | [GET/POST] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

- Errores: [formato y códigos]
- Rate limiting: [COMPLETAR]
- Versionado: [COMPLETAR]

## 9. Modelo de datos
| Entidad | Campos clave | Relaciones | Notas |
|---|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

- Migraciones y rollback: [COMPLETAR]

## 10. Auth y autorización
- Proveedor: [COMPLETAR]
- Sesiones/tokens: [COMPLETAR]
- Roles y permisos: [COMPLETAR]
- Validación en servidor: obligatoria.

## 11. Infraestructura y despliegue
| Entorno | URL | Proveedor | Notas |
|---|---|---|---|
| Local | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Staging | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Producción | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

- CI/CD: [COMPLETAR]
- Rollback: [COMPLETAR]
- Backups: [COMPLETAR]

## 12. Observabilidad
| Señal | Herramienta | Retención | Alerta |
|---|---|---|---|
| Logs | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Métricas | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Errores | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 13. ADRs
| ID | Decisión | Alternativas | Estado | Fecha |
|---|---|---|---|---|
| ADR-001 | [COMPLETAR] | [COMPLETAR] | Propuesta | [COMPLETAR] |

## 14. Riesgos y deuda técnica
| Riesgo / Deuda | Impacto | Probabilidad | Mitigación |
|---|---|---|---|
| [COMPLETAR] | Alto/Medio/Bajo | Alta/Media/Baja | [COMPLETAR] |
