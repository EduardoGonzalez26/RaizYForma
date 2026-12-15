# TESTING.md — Estrategia de pruebas

> Estado: Borrador | Versión: 0.1 | Owner: [COMPLETAR]

## 1. Pirámide
| Nivel | Cantidad | Velocidad | Objetivo |
|---|---|---|---|
| Unit | Alta | Muy rápida | Lógica pura |
| Integration | Media | Rápida | Módulos, APIs, datos |
| E2E | Baja | Lenta | Flujos críticos |
| Manual | Excepcional | Variable | UX |

## 2. Herramientas y comandos
| Tipo | Herramienta | Comando |
|---|---|---|
| Unit | [COMPLETAR] | `[COMPLETAR]` |
| Integration | [COMPLETAR] | `[COMPLETAR]` |
| E2E | Playwright | `npx playwright test` |
| Lint | [COMPLETAR] | `[COMPLETAR]` |
| Typecheck | [COMPLETAR] | `[COMPLETAR]` |

## 3. Unit
- Probar comportamiento, no implementación.
- Nombre: `should [resultado] when [condición]`.
- Estructura AAA: Arrange, Act, Assert.
- Un test falla por una sola razón. Cubrir bordes y errores esperados.

## 4. Integration
- Módulos reales; base de datos de test o contenedores efímeros.
- Limpiar estado entre tests.
- Verificar contratos, validaciones y permisos.
- Mockear solo servicios externos e inestables.

## 5. E2E (Playwright)
- Un test por flujo crítico: [COMPLETAR: registro, login, compra, etc.].
- Selectores accesibles (`getByRole`, `getByLabel`).
- Sin esperas fijas; esperar por estado o respuesta.
- Screenshot/trace en fallo. Verificar consola y red.
- Probar mobile y desktop.

```bash
npx playwright test
npx playwright test --ui
npx playwright show-report
```

## 6. Datos y mocks
- Fixtures: [COMPLETAR: ubicación]. Factories: [COMPLETAR].
- Sin datos personales reales. Datos reproducibles.

## 7. Cobertura y gates
| Métrica | Mínimo | Bloqueante |
|---|---|---|
| Tests fallidos | 0 | Sí |
| Lint | 0 errores | Sí |
| Typecheck | 0 errores | Sí |
| Cobertura | [COMPLETAR] | [Sí/No] |

## 8. CI
- [ ] Instalar con lockfile.
- [ ] Lint + typecheck.
- [ ] Unit + integration.
- [ ] E2E en staging.
- [ ] Bloquear merge si falla un gate.

## 9. Reproducir un bug
1. Caso mínimo. 2. Test que falla. 3. Fix. 4. Verificar regresión. 5. Documentar causa raíz.

## 10. DoD de tests
- [ ] Tests nuevos o actualizados.
- [ ] Suite completa en verde.
- [ ] Flujos críticos verificados con Playwright.
- [ ] Sin tests flaky conocidos.
