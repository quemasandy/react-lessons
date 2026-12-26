# 12 · Pruebas: Testing Library, historias como pruebas y axe

## Concepto

Kent C. Dodds: «cuanto más se parezcan tus pruebas a cómo se usa el software, más confianza te dan». En un sistema de diseño eso significa **probar la API pública** (props, roles, teclado, lo que se ve y lo que se anuncia), nunca clases ni estado interno.

Este repo prueba en cuatro capas:

| Capa | Qué comprueba | Archivo |
|---|---|---|
| **Tokens** | Contraste WCAG de 16 pares en ambos temas; mismos nombres en claro y oscuro; ningún primitivo en el CSS. | `src/tokens.test.ts` |
| **Unitarias de componente** | Contratos finos: `type="button"`, `asChild`, `ref`, deprecación, cableado de `Field`, modos de `useControllableState`, `cn`. | `src/**/*.test.tsx` |
| **Historias como pruebas** | Cada historia se renderiza con los decoradores de Storybook, ejecuta su `play` y pasa axe. | `src/stories.test.tsx` |
| **Accesibilidad en el navegador** | Panel a11y de Storybook con violaciones como error. | `.storybook/preview.tsx` |

### Consultas por rol, no por clase

```tsx
// Busca como lo haría un lector de pantalla: por rol y nombre accesible.
screen.getByRole('button', { name: 'Guardar cambios' })
// Busca un campo por su etiqueta: falla si la etiqueta no está enlazada.
screen.getByLabelText('Correo')
```

Si una prueba no encuentra un elemento por rol y nombre, probablemente **tampoco lo encuentra un lector de pantalla**: la prueba te está señalando un problema de accesibilidad.

### Historias portables

`composeStories` convierte cada historia en un componente ejecutable con los decoradores y parámetros de `preview.tsx`. `Historia.run()` la renderiza y ejecuta su `play`. Así una sola fuente (la historia) sirve para documentar, revisar y probar.

### Lo que este repo todavía no prueba

- **Navegador real**: las pruebas corren en jsdom, que no calcula estilos, colores ni maquetación. Por eso el contraste se mide sobre los tokens y no sobre el DOM. El siguiente paso es `@storybook/addon-vitest` en modo navegador con Playwright.
- **Regresión visual**: capturas con Playwright, en tu equipo, comparan imágenes de cada historia antes y después de un cambio. En empresas suele hacerlo un servicio como Chromatic en cada PR; aquí no usamos CI.

## Por qué lo hacen las empresas

- Un cambio en `Button` puede romper 200 pantallas. Las pruebas del sistema son la red que permite cambiar rápido.
- The Pragmatic Engineer describe la misma pila por capas: unitarias, Storybook y Chromatic en cada PR.

## Dónde está en este repo

```bash
# Todas las pruebas una vez (genera los tokens antes).
npm test
# Modo observación mientras escribes.
npm run test:watch
```

## Ejercicio

1. Quita `<DialogTitle>` de la historia `Dialog → Confirmación`. → La prueba falla dos veces: la función `play` ya no encuentra el diálogo por su nombre y Radix avisa en la consola de que falta el título. Un diálogo sin nombre es un diálogo que el lector de pantalla anuncia como «diálogo» a secas.
2. Añade a `Select.stories.tsx` una función `play` que abra el selector con el teclado (`{ArrowDown}`), elija «Entregado» y compruebe que el disparador muestra ese texto. → La prueba pasa en `npm test`.
3. Reto: instala `@storybook/addon-vitest` y `@vitest/browser-playwright`, ejecuta las historias en Chromium y activa la regla `color-contrast` de axe. → Compara con `tokens.test.ts`: ¿cuál de las dos detecta un `className` que sobrescribe el color?

## Para la entrevista

«Pruebo el contrato público con Testing Library, consultando por rol y nombre como un lector de pantalla. Reutilizo las historias de Storybook como pruebas, con su función play y axe, y mido el contraste sobre los tokens. Lo siguiente sería regresión visual con capturas de Playwright.»
