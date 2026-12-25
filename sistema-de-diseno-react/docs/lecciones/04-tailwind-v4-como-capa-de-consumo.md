# 04 · Tailwind v4 como capa de consumo de tokens

## Concepto

Tailwind no es el sistema de diseño: es **la forma de consumir sus tokens**. En Tailwind v4 el tema se define en CSS con `@theme`, y cada variable genera utilidades: `--color-accent` crea `bg-accent`, `text-accent`, `border-accent`, etc.

Este repo hace dos cosas que vale la pena copiar:

1. **Vacía la paleta por defecto** (`--color-*: initial`, igual con radios y sombras). Nadie puede escribir `bg-blue-500` y saltarse los tokens; la clase simplemente no existe.
2. **Usa `@theme inline`** para que la utilidad escriba `var(--ds-color-accent-bg)` directamente. Así el valor cambia en tiempo de ejecución con `data-theme`, sin recompilar.

Los **tokens de componente** no se convierten en utilidades; se usan con la sintaxis de variable de Tailwind v4: `rounded-(--ds-button-radius)`, `h-(--ds-button-height-md)`.

`tailwind-merge` necesita conocer tus nombres. Sin configurarlo, no sabe que `bg-accent` y `bg-danger` chocan. `src/lib/cn.ts` lo amplía con todos los colores, radios y sombras de `theme.css`, y `src/lib/cn.test.ts` lo comprueba.

## Por qué lo hacen las empresas

- **shadcn/ui** popularizó este patrón: variables CSS como fuente y Tailwind como capa de utilidades.
- El **CSS-in-JS de runtime** va de salida: styled-components está en modo mantenimiento desde marzo de 2025 y choca con React Server Components. Las alternativas son Tailwind v4, CSS Modules o *zero-runtime* (vanilla-extract, Panda). Sanity, por ejemplo, migra a vanilla-extract.
- **Adobe Spectrum 2** llega al mismo objetivo por otro camino: una *style macro* que solo acepta valores de token en tiempo de compilación.

## Dónde está en este repo

- `src/styles/theme.css`: el mapeo token → utilidad.
- `src/styles/index.css`: orden de importación (Tailwind, tokens, componentes, mapeo) y `@source '../components'` para el build de la librería.
- `src/lib/cn.ts`: `clsx` + `tailwind-merge` extendido.

## Ejercicio

1. En `Button.tsx` cambia `bg-danger` por `bg-red-600`. → Storybook muestra el botón destructivo sin fondo: la clase no existe. Vuelve a `bg-danger`.
2. Añade el radio semántico `radius.field` en `semantic/base.json5`, mapéalo en `theme.css` como `--radius-field` y úsalo en `Input`. → `rounded-field` funciona. Ahora escribe `cn('rounded-control', 'rounded-field')` en `cn.test.ts`. → Falla hasta que añades `'field'` a `radius` en `cn.ts`. Esa es la razón de extender tailwind-merge.

## Para la entrevista

«Uso Tailwind como capa de consumo: los tokens viven en variables CSS, `@theme inline` los expone como utilidades y vacío la paleta por defecto para que nadie use colores crudos. Extiendo tailwind-merge con los nombres del sistema para que `className` pueda sobrescribir sin conflictos.»
