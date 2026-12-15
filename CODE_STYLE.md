# CODE_STYLE.md — Convenciones de código

> Estado: Borrador | Versión: 0.1 | Owner: [COMPLETAR]

## 1. Principios
- Claridad sobre cleverness.
- Consistencia: sigue el patrón existente antes de inventar.
- Simplicidad: la solución más pequeña que resuelve.
- Tipado fuerte: sin `any` injustificado; validar en los límites.
- Seguridad por defecto: sin secretos; validar entradas.

## 2. Estructura
```text
src/
  app/            # rutas, páginas, layouts
  components/     # ui/ y features/
  lib/            # utilidades y clientes
  server/         # acciones y APIs
  types/          # tipos compartidos
tests/
docs/
```
- [COMPLETAR: ajustar al stack real.] No crear carpetas sin justificar.

## 3. Nombres
| Elemento | Convención | Ejemplo |
|---|---|---|
| Archivos | kebab-case | `user-card.tsx` |
| Componentes | PascalCase | `UserCard` |
| Funciones/variables | camelCase | `getUserData` |
| Constantes | UPPER_SNAKE_CASE | `MAX_RETRIES` |
| Tipos | PascalCase | `UserProfile` |
| Hooks | use + PascalCase | `useUserProfile` |
| Tablas | snake_case plural | `user_sessions` |

## 4. TypeScript
- `strict: true`; sin `any`, sin `@ts-ignore`; si es inevitable, documentar.
- Validar datos externos con [Zod/valibot] en los límites.
- `const` por defecto; funciones pequeñas con una responsabilidad.

## 5. Formato y lint
| Herramienta | Comando |
|---|---|
| Formatter | `[COMPLETAR]` |
| Lint | `[COMPLETAR]` |
| Typecheck | `[COMPLETAR]` |

- No mezclar cambios de formato con cambios funcionales.

## 6. Imports
- Orden: estándar, externos, internos absolutos, relativos, estilos.
- Alias `@/` si está configurado. Sin imports circulares ni muertos.
- No importar módulos de servidor en componentes de cliente.

## 7. Componentes y hooks
- Componentes de función con props tipadas.
- Presentacionales sin lógica de negocio.
- Hooks `use*`, sin condicionales antes de la llamada.
- Un componente por archivo salvo helpers internos.

## 8. Estado y datos
- Estado local primero. Sin estado duplicado o derivable.
- Validar respuestas de API antes de usarlas.
- Manejar loading, empty, error y success.
- No mezclar fetching con presentación.

## 9. Errores y logging
- Sin `catch` vacíos. Errores con contexto útil.
- Distinguir esperados de inesperados.
- Nunca loggear secretos ni datos personales.
- Logger del proyecto: [COMPLETAR]. Mensajes claros y accionables.

## 10. Comentarios
- Comentar el porqué, no el qué. Sin código comentado.
- Documentar funciones públicas complejas.

## 11. Git
- Ramas: `feat/`, `fix/`, `chore/`, `docs/`.
- Commits: `tipo(alcance): descripción`.
- Sin commit ni push sin pedido explícito.

## 12. Checklist
- [ ] Nombres claros; sin `any` injustificado.
- [ ] Sin imports muertos ni secretos.
- [ ] Errores y estados manejados.
- [ ] Tests actualizados; lint y typecheck en verde.
- [ ] Cambio mínimo, sin refactors innecesarios.
