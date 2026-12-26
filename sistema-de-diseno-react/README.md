# Sistema de diseño en React · masterclass

Un sistema de diseño completo, construido como lo hacen las empresas: tokens en tres capas con temas claro y oscuro, componentes accesibles sobre Radix y Tailwind v4, Storybook como banco de trabajo, pruebas automáticas de accesibilidad y contraste, empaquetado como librería y versionado con Changesets. Lo acompañan 17 lecciones en español, cada una con concepto, por qué lo hacen las empresas, dónde está en el código y un ejercicio.

## Qué vas a aprender

- **Tokens de diseño:** primitivos privados, semánticos por intención y tokens de componente en formato DTCG, compilados con Style Dictionary.
- **Temas:** claro, oscuro y anidados con `data-theme`, y cómo añadir una marca.
- **Componentes de librería:** variantes con `cva`, composición con `asChild` y piezas compuestas, `ref` como prop en React 19, controlado vs no controlado.
- **Accesibilidad de verdad:** teclado, foco, ARIA, formularios enlazados y contraste WCAG medido en cada tema.
- **Storybook:** una historia por variante y estado, MDX, addon de accesibilidad e historias que corren como pruebas.
- **Publicar una librería:** ESM con tree-shaking, tipos, CSS, `exports`, semver, changelog y deprecaciones.
- **Gobernanza y cómo trabajan los mejores:** contribución, cuándo algo entra al sistema, métricas y sistemas pensados para agentes de IA.

## Stack

- React 19 + TypeScript 7, Vite 8 en modo librería
- Radix Primitives, `class-variance-authority`, `clsx`, `tailwind-merge`
- Tailwind CSS v4 (`@theme inline`)
- Style Dictionary 5 con tokens DTCG en JSON5
- Storybook 11 (addon docs y a11y)
- Vitest 5 + Testing Library + axe-core
- Changesets, oxlint con reglas `jsx-a11y`

## Cómo arrancarlo

```bash
# Entra en la carpeta del sistema.
cd sistema-de-diseno-react
# Instala las dependencias exactas de package-lock.json.
npm ci
# Abre Storybook en http://localhost:6006 (genera los tokens antes).
npm run dev
```

Comprobaciones:

```bash
# Estilo y accesibilidad del JSX.
npm run lint
# Tipos.
npm run typecheck
# Pruebas: contraste de tokens, componentes e historias con axe.
npm test
# Librería en dist/: JavaScript, tipos, CSS y tokens.
npm run build
# Storybook estático en storybook-static/.
npm run build-storybook
# Todo lo anterior seguido.
npm run check
```

No hay CI ni despliegue: todas las comprobaciones corren en tu equipo. Ejecuta `npm run check` antes de cada commit.

## Mapa de lecciones

Están en `docs/lecciones/`. Hazlas en orden: cada una se apoya en la anterior.

| # | Lección | Código principal |
|---|---|---|
| 01 | [Qué es un sistema de diseño (y qué no)](docs/lecciones/01-que-es-un-sistema-de-diseno.md) | todo el repo |
| 02 | [Tokens en tres capas](docs/lecciones/02-tokens-en-tres-capas.md) | `tokens/`, `scripts/build-tokens.mjs` |
| 03 | [Temas: claro, oscuro y multimarca](docs/lecciones/03-temas-claro-oscuro-y-multimarca.md) | `tokens/semantic/`, `.storybook/preview.tsx` |
| 04 | [Tailwind v4 como capa de consumo](docs/lecciones/04-tailwind-v4-como-capa-de-consumo.md) | `src/styles/theme.css`, `src/lib/cn.ts` |
| 05 | [Anatomía de un componente: variantes](docs/lecciones/05-anatomia-de-un-componente-variantes.md) | `Button`, `Badge` |
| 06 | [Composición: asChild, piezas y ref](docs/lecciones/06-composicion-aschild-piezas-y-ref.md) | `Button`, `Field`, `Dialog` |
| 07 | [Controlado vs no controlado](docs/lecciones/07-controlado-vs-no-controlado.md) | `useControllableState`, `ToggleButton` |
| 08 | [Primitivas headless](docs/lecciones/08-primitivas-headless.md) | `Checkbox`, `Select`, `Dialog`, `Tabs`, `Toast` |
| 09 | [Accesibilidad](docs/lecciones/09-accesibilidad.md) | `src/tokens.test.ts`, `src/stories.test.tsx` |
| 10 | [Formularios accesibles con Field](docs/lecciones/10-formularios-accesibles-con-field.md) | `Field` |
| 11 | [Storybook como banco de trabajo](docs/lecciones/11-storybook-como-banco-de-trabajo.md) | `.storybook/`, `src/docs/` |
| 12 | [Pruebas](docs/lecciones/12-pruebas.md) | `src/**/*.test.*` |
| 13 | [Empaquetado como librería](docs/lecciones/13-empaquetado-como-libreria.md) | `vite.config.ts`, `package.json` |
| 14 | [Versionado y Changesets](docs/lecciones/14-versionado-y-changesets.md) | `.changeset/`, `CHANGELOG.md`, `src/lib/deprecar.ts` |
| 15 | [Gobernanza](docs/lecciones/15-gobernanza.md) | `CONTRIBUTING.md`, `src/patterns/` |
| 16 | [Cómo trabajan los mejores](docs/lecciones/16-como-trabajan-los-mejores.md) | `docs/investigacion/` |
| 17 | [Sistemas de diseño para agentes de IA](docs/lecciones/17-sistemas-de-diseno-para-agentes.md) | `docs/plantillas/` |

Cada lección termina con una respuesta de 20 segundos para entrevistas.

## Estructura

```text
sistema-de-diseno-react/
├── tokens/                 # Fuente de verdad de los tokens (DTCG en JSON5)
│   ├── primitive/          # Capa 1: paleta y escalas (privada)
│   ├── semantic/           # Capa 2: intención; base + un archivo por tema
│   └── component/          # Capa 3: decisiones de cada componente
├── scripts/                # Pipeline de tokens y copia de archivos al build
├── src/
│   ├── styles/             # Entrada de CSS, mapeo a Tailwind y tokens generados
│   ├── lib/                # cn, useControllableState, deprecar
│   ├── components/         # Un componente por carpeta: .tsx, .stories.tsx y pruebas
│   ├── patterns/           # Pantallas de ejemplo hechas solo con el sistema
│   ├── docs/               # Páginas MDX de Storybook
│   └── index.ts            # API pública
├── .storybook/             # Configuración de Storybook
├── .changeset/             # Cambios pendientes de publicar
├── docs/                   # Lecciones, investigación y plantillas
├── CONTRIBUTING.md         # Reglas de contribución y deprecación
└── CHANGELOG.md            # Historial de versiones
```

## Usarlo desde otra app

```bash
# Genera el paquete instalable @quemasandy/sistema-ui-0.1.0.tgz.
npm run build && npm pack
```

```tsx
// Estilos del sistema (tokens, temas y utilidades ya compilados).
import '@quemasandy/sistema-ui/styles.css'
// Componentes con nombre: el bundler solo incluye los que importas.
import { Button, Field, FieldLabel, FieldControl, Input } from '@quemasandy/sistema-ui'
```

Pon `data-theme="dark"` en `<html>` o en cualquier contenedor para el tema oscuro.

## Lo que queda fuera (y es el siguiente paso)

- **Pruebas en navegador real y regresión visual**: las pruebas corren en jsdom. El siguiente paso es `@storybook/addon-vitest` con Playwright en tu equipo (lección 12).
- **CI y despliegue**: a propósito, este proyecto no usa GitHub Actions ni publica nada; todo se comprueba en local.
- **Publicación en npm**: el paquete es `private`; la lección 13 explica qué cambiar para publicarlo.
- **Figma**: no hay archivo de Figma conectado; la lección 16 describe cómo lo hacen Primer y Figma con Code Connect.
