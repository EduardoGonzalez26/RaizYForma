# DESIGN_SYSTEM.md — Sistema de diseño

> Estado: Borrador | Versión: 0.1 | Owner: [COMPLETAR]

## 1. Principios
- Claridad: [COMPLETAR]
- Consistencia: [COMPLETAR]
- Accesibilidad: WCAG AA mínimo.
- Jerarquía: [COMPLETAR]
- Personalidad: [COMPLETAR]

## 2. Marca
| Elemento | Definición |
|---|---|
| Nombre | [COMPLETAR] |
| Tono de voz | [COMPLETAR] |
| Logo | [COMPLETAR: ruta] |
| Uso correcto | [COMPLETAR] |
| Uso incorrecto | [COMPLETAR] |

## 3. Tokens

### Color
| Token | Valor | Uso |
|---|---|---|
| `color-brand` | `[#HEX]` | Acción principal |
| `color-brand-hover` | `[#HEX]` | Hover |
| `color-bg` | `[#HEX]` | Fondo |
| `color-surface` | `[#HEX]` | Superficies |
| `color-text` | `[#HEX]` | Texto |
| `color-text-muted` | `[#HEX]` | Texto secundario |
| `color-success` | `[#HEX]` | Éxito |
| `color-warning` | `[#HEX]` | Advertencia |
| `color-danger` | `[#HEX]` | Error |
| `color-border` | `[#HEX]` | Bordes |

### Tipografía
| Token | Fuente | Tamaño | Peso | Interlineado | Uso |
|---|---|---|---|---|---|
| `text-h1` | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | Título |
| `text-h2` | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | Sección |
| `text-body` | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | Texto |
| `text-small` | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | Auxiliar |
| `text-mono` | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] | Código |

### Espaciado y radios
| Token | Valor | Uso |
|---|---|---|
| `space-1/2/3/4/6/8/12` | `4/8/12/16/24/32/48px` | Escala única |
| `radius-sm/md/lg` | [COMPLETAR] | Bordes |
| `shadow-sm/md` | [COMPLETAR] | Elevación |
| `duration-fast` | [COMPLETAR] | Microinteracción |

## 4. Layout
| Breakpoint | Ancho mínimo | Columnas | Contenedor |
|---|---|---|---|
| Mobile | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Tablet | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |
| Desktop | [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 5. Componentes
| Componente | Variantes | Estados |
|---|---|---|
| Button | primary/secondary/ghost/danger | default/hover/focus/active/disabled/loading |
| Input | text/email/password/search | default/focus/error/disabled |
| Card | default/interactive | default/hover/selected |
| Modal | sm/md/lg | open/closing/error |
| Table | default/compact | default/loading/empty/error |
| Toast | info/success/warning/error | visible/dismissed |

- Touch targets ≥44px; iconos consistentes; foco visible siempre.

## 6. Patrones
| Patrón | Comportamiento | Mensaje |
|---|---|---|
| Loading | [COMPLETAR] | [COMPLETAR] |
| Empty state | [COMPLETAR] | [COMPLETAR] |
| Error | [COMPLETAR] | [COMPLETAR] |
| Confirmación destructiva | [COMPLETAR] | [COMPLETAR] |
| Validación | [COMPLETAR] | [COMPLETAR] |

## 7. Accesibilidad
- Contraste mínimo 4.5:1 en texto normal.
- Navegación por teclado completa y foco visible.
- Labels y errores asociados en formularios.
- `prefers-reduced-motion` respetado.
- Alt text en imágenes con significado.

## 8. Microcopy
- Idioma: español. Tono: [COMPLETAR].
- Botones: verbo + objeto. Errores: qué pasó y cómo resolverlo.
- Fechas y números: [formato].

## 9. Iconografía
- Librería: [COMPLETAR]; tamaños [COMPLETAR]; grosor [COMPLETAR].

## 10. Temas
| Tema | Estado | Notas |
|---|---|---|
| Light | [COMPLETAR] | [COMPLETAR] |
| Dark | [COMPLETAR] | [COMPLETAR] |

## 11. QA visual
- [ ] Tokens usados, sin colores hardcodeados.
- [ ] Estados hover/focus/active/disabled/loading.
- [ ] Responsive verificado en mobile, tablet y desktop.
- [ ] Consola, red y overflow sin errores (Playwright).
