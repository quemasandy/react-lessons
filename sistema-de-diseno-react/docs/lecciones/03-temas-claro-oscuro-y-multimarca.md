# 03 · Temas: claro, oscuro y multimarca

## Concepto

Un tema es **otra asignación de los mismos semánticos**. `color.accent.bg` existe en ambos temas; en claro apunta a `blue.600` y en oscuro a `blue.400`. El componente no sabe que hay temas.

Tres detalles que separan un tema bien hecho de uno frágil:

1. **El texto sobre acento cambia de color**: en oscuro el fondo de acento es claro (`blue.400`), así que `color.fg.on-accent` pasa a casi negro. Por eso existe ese semántico en vez de usar «blanco».
2. **Las sombras necesitan más opacidad en oscuro** para notarse (`shadow.raised`).
3. **Los temas se pueden anidar**. Una tarjeta con `data-theme="dark"` dentro de una página clara funciona porque los tokens de componente se declaran en `:root, [data-theme]` y se recalculan en cada elemento con tema. Si solo estuvieran en `:root`, `--ds-button-primary-bg` quedaría resuelto con el valor claro.

**Tema y modo son dimensiones distintas** (Nathan Curtis): *modo* es claro u oscuro; *tema* o *marca* es «Marca A» o «Marca B». Un sistema multimarca combina ambas: `marca-a/light`, `marca-a/dark`, etc.

## Por qué lo hacen las empresas

- **Primer** genera claro, oscuro y variantes de alto contraste y daltonismo como *overrides* sobre una base.
- **Figma** anunció colecciones extendidas para multimarca y exportación de variables en formato DTCG (con límites: los tokens compuestos aún no viajan bien).
- **Atlassian** migró sus productos a tokens con codemods y un fallback en CSS: `var(--ds-surface-raised, #eee)`.

## Dónde está en este repo

- `scripts/build-tokens.mjs`, función `construirTema`: el claro se escribe en `:root, [data-theme="light"]` y el oscuro en `[data-theme="dark"]`.
- `src/styles/theme.css`: `@custom-variant dark` hace que la variante `dark:` de Tailwind dependa de `data-theme`, no del sistema operativo.
- `.storybook/preview.tsx`: el botón **Tema** de la barra y la opción **Ambos**.

## Ejercicio

1. En Storybook elige **Ambos** y abre **Componentes → Button**. → Ves la misma historia en los dos temas; el texto del botón principal es blanco en claro y casi negro en oscuro.
2. Crea `tokens/semantic/marca-verde.json5` copiando `light.json5` y apunta `accent.*` a una paleta verde nueva en `primitive/color.json5`. Añade `'marca-verde'` al bucle final de `build-tokens.mjs` con su selector. → Con `data-theme="marca-verde"` en el decorador, todos los botones cambian sin tocar un componente.
3. Ejecuta `npm test`. → La prueba de contraste te dirá si tu verde cumple 4.5:1 con el texto encima. Ajusta hasta que pase.

## Para la entrevista

«El modo oscuro no es invertir colores: es reasignar semánticos, cuidar el texto sobre acento, las sombras y el contraste en ambos temas. Lo controlo con un atributo `data-theme` para poder anidar temas, y una prueba automática mide el contraste WCAG de cada par.»
