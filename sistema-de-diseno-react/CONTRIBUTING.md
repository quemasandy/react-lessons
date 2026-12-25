# Cómo contribuir al sistema

Este sistema sigue un modelo **híbrido**: un núcleo dueño de la arquitectura (tokens, herramientas, componentes base) y contribución abierta con estas reglas. Ver la lección `docs/lecciones/15-gobernanza.md`.

## Qué puedes proponer directamente

- Arreglos de errores, de accesibilidad o de documentación.
- Historias nuevas para estados que faltan.
- Mejoras pequeñas que no cambian la API.

## Qué necesita propuesta antes de programar

- Un componente nuevo.
- Una prop, variante o token nuevos.
- Cualquier cambio que rompa la API (major).

Abre un issue con: **problema**, **quién lo necesita** (productos o pantallas), **API propuesta**, **accesibilidad** (rol, teclado, foco, nombre accesible) y **alternativas** que descartaste.

## ¿Componente del sistema o receta de producto?

Entra al núcleo solo si cumple las tres:

1. **Se repite** en al menos tres productos o pantallas.
2. **Es genérico**: no tiene lógica de negocio.
3. **Tiene dueño** que lo mantendrá.

Si no, vive como receta en el producto (aquí, en `src/patterns/`) y puede graduarse más tarde.

## Lista de comprobación de un componente nuevo

- [ ] Extiende las props nativas del elemento (`ComponentProps<'…'>`) y acepta `className`.
- [ ] Variantes con `cva`, nombradas por intención; tipos derivados con `VariantProps`.
- [ ] Solo tokens semánticos o de componente; ningún color crudo ni primitivo.
- [ ] Si tiene estado: `value` / `defaultValue` / `on…Change` (usa `useControllableState`).
- [ ] Teclado y ARIA según las ARIA Authoring Practices; si es complejo, sobre una primitiva headless.
- [ ] Foco visible con `focus-visible:ring-focus`.
- [ ] `data-slot` en cada pieza.
- [ ] Historia por variante y por estado (incluidos error, vacío y deshabilitado), con `play` si tiene interacción.
- [ ] Pasa `npm test` (axe en sus historias, sin violaciones).
- [ ] Exportado en `src/index.ts`.
- [ ] Un changeset (`npm run changeset`).
- [ ] Cada línea de código con su comentario en español, como el resto del repositorio.

## Política de deprecación

1. **Deprecar es minor**: el uso viejo sigue funcionando, con aviso en desarrollo que **nombra el reemplazo** (`src/lib/deprecar.ts`).
2. El changelog anuncia la deprecación y la versión en la que se elimina.
3. Se mantiene al menos **una versión minor completa** y, en un sistema con usuarios reales, varios meses.
4. **Eliminar es major**, con guía de migración y, si es mecánico, un codemod.

## Comprobaciones antes de abrir un PR

```bash
# Estilo y accesibilidad del JSX.
npm run lint
# Tipos.
npm run typecheck
# Pruebas de tokens, componentes e historias.
npm test
# Librería y Storybook compilan.
npm run build && npm run build-storybook
```

Todo junto: `npm run check`.
