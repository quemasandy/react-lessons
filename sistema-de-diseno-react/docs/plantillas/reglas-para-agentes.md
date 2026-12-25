# Reglas para agentes que generen interfaz con @quemasandy/sistema-ui (borrador)

> Plantilla de la lección 17. Para activarla, cópiala como archivo de reglas del proyecto que consume el sistema.

## Siempre

- Importa componentes solo desde `@quemasandy/sistema-ui`. Si falta uno, usa una receta local en `src/patterns/` y avisa; no lo inventes dentro de `src/components/`.
- Usa solo utilidades de color, radio y sombra definidas en `src/styles/theme.css` (`bg-surface`, `text-fg-muted`, `rounded-control`…). No existen `bg-blue-500` ni similares.
- Botones: una sola acción `primary` por pantalla; `destructive` para borrar; nunca `variant="danger"` (deprecado).
- Formularios: cada control dentro de `Field` con `FieldLabel`; errores con `FieldError` y `invalid` en la raíz.
- Diálogos: siempre con `DialogTitle`; disparadores con `asChild` sobre `Button`.
- Botón de solo icono: `size="icon"` y `aria-label`.

## Antes de terminar

- `npm run lint`, `npm run typecheck` y `npm test` en verde.
- Una historia nueva por cada estado de interfaz que añadas.
- Un changeset si cambias algo que ve quien consume.

## Nunca

- Editar `src/styles/generated/` (se genera desde `tokens/`).
- Usar primitivos de color en componentes.
- Quitar una prueba o una regla de accesibilidad para que algo pase.
