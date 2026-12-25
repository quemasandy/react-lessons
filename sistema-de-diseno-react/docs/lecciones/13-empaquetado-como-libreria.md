# 13 · Empaquetado como librería: build, exports y tree-shaking

## Concepto

Publicar un sistema es publicar **cuatro artefactos**:

| Artefacto | Herramienta | Salida |
|---|---|---|
| JavaScript ESM, un archivo por módulo | Vite (Rolldown) en modo librería con `preserveModules` | `dist/**/*.js` |
| Tipos | `tsc -p tsconfig.build.json` (`emitDeclarationOnly`) | `dist/**/*.d.ts` |
| CSS compilado | `@tailwindcss/cli` sobre `src/styles/index.css` | `dist/styles.css` |
| Tokens y mapeo para Tailwind | `scripts/copy-assets.mjs` | `dist/tokens/*.json`, `dist/theme.css` |

### `package.json` de una librería

- **`exports`** define la API pública de archivos. Lo que no está ahí no se puede importar, y por tanto no es un *breaking change* si cambia.
- **`peerDependencies`** para React: la app pone su React; dos copias de React rompen los hooks.
- **`dependencies`** para Radix, cva, clsx y tailwind-merge: se instalan con la librería pero **no se empaquetan dentro** (son `external` en `vite.config.ts`), así la app las deduplica.
- **`sideEffects: ["**/*.css"]`**: le dice al bundler que el JavaScript no tiene efectos al importarse y puede eliminar lo que no se usa, salvo los CSS.
- **`files`**: qué entra en el `.tgz` publicado.

### Tree-shaking comprobado

Con `npm pack` y una app de Vite que solo importa `Button`, el bundle final contiene `data-slot="button"` y ningún rastro de Dialog, Select, Tabs ni Toast. Eso es gracias a ESM, exportaciones con nombre, `preserveModules` y `sideEffects`.

### Dos formas de consumir los estilos

```ts
// Opción A: la app importa el CSS ya compilado (no necesita Tailwind).
import '@quemasandy/sistema-ui/styles.css'
```

```css
/* Opción B: la app ya usa Tailwind v4 y compila ella misma (comparte utilidades con su propio código). */
@import 'tailwindcss';
/* Mapeo de tokens a utilidades del sistema. */
@import '@quemasandy/sistema-ui/theme.css';
/* Indica a Tailwind que lea las clases dentro de la librería. */
@source '../node_modules/@quemasandy/sistema-ui/dist';
```

En la opción B la app también debe importar las variables de los tokens; es un buen ejercicio completarla.

## Por qué lo hacen las empresas

- Brad Frost recomienda publicar cada capa del núcleo como **paquete versionado** para que los productos actualicen con facilidad.
- Primer publica `@primer/primitives` (tokens) y `@primer/react` (componentes) por separado.

## Dónde está en este repo

```bash
# Tokens, JavaScript, tipos, CSS y archivos extra en dist/.
npm run build
# Simula la publicación y deja el .tgz en la carpeta actual.
npm pack
```

`"private": true` en `package.json` impide publicar por accidente. Para publicar en npm habría que quitarlo, tener una cuenta y un token, y ejecutar `npx changeset publish`.

## Ejercicio

1. Ejecuta `npm pack --dry-run` y revisa la lista. → No debe haber historias, pruebas ni `src/`.
2. Crea una app de Vite fuera del repo, instala el `.tgz` y usa `Button` y `Dialog`. → Funciona con solo `import '@quemasandy/sistema-ui/styles.css'`.
3. Reto: separa los tokens en su propio paquete `@quemasandy/sistema-tokens` dentro de un monorepo con npm workspaces. Ajusta `.changeset/config.json` para versionarlos por separado.

## Para la entrevista

«Publico ESM con un archivo por módulo, tipos con tsc, CSS compilado y los tokens en JSON. React va como peerDependency, las demás dependencias como externas, y `exports` más `sideEffects` permiten tree-shaking real. Lo verifico instalando el tarball en una app aparte.»
