# 14 · Versionado: semver, Changesets, changelog y deprecación

## Concepto

Un sistema de diseño es una **dependencia de otros equipos**. Cada versión es una promesa:

| Cambio | Ejemplo | Versión |
|---|---|---|
| **patch** | Arreglo de foco, tipo incorrecto, ajuste de estilo sin cambio de API | 0.1.0 → 0.1.1 |
| **minor** | Componente o prop nueva, token nuevo, **deprecación** | 0.1.0 → 0.2.0 |
| **major** | Quitar o renombrar una prop, un componente o un token; estrechar tipos | 0.x → 1.0.0 |

Reglas tomadas de Primer React: **las deprecaciones son minor y las eliminaciones son major**.

> Antes de la 1.0.0, semver permite romper en una minor. Un sistema que ya usan otros equipos debería pasar a 1.0.0 pronto para que la promesa sea real.

### Flujo con Changesets

1. Cada PR que cambia algo visible añade un archivo con `npm run changeset`: qué paquete, qué tipo de cambio y una frase para el changelog **escrita para quien consume**, no para quien programa.
2. Al publicar, `npm run version-packages` junta los archivos, sube la versión, escribe `CHANGELOG.md` y borra los archivos consumidos.
3. En empresas con CI, la acción `changesets/action` abre un PR «Version Packages» y, al fusionarlo, publica en npm. Aquí no hay CI: ejecutas `npm run version-packages` en tu equipo y haces commit del resultado.

### Deprecar bien

Murphy Trueman lo resume: aviso en desarrollo que **nombra el reemplazo**, el componente viejo como envoltorio delgado del nuevo y meses de margen. Aquí:

- `Button variant="danger"` sigue funcionando (mismas clases que `destructive`).
- `deprecar()` imprime un aviso **una vez** y **solo fuera de producción**.
- Hay una prueba que lo garantiza y el changelog lo anuncia.
- La eliminación está fechada: v2.0.0.

## Por qué lo hacen las empresas

- Sin semver, cada actualización es una apuesta y los equipos dejan de actualizar. Un sistema que nadie actualiza está muerto aunque siga en `package.json`.
- Primer usa un bot que exige un changeset en cada PR que toca la API pública.

## Dónde está en este repo

- `.changeset/config.json`: rama base `master`, paquete privado versionado sin publicar.
- `CHANGELOG.md`: la v0.1.0, generada con dos changesets (lanzamiento y deprecación).
- `src/lib/deprecar.ts` y su uso en `Button.tsx`.

```bash
# Crea un changeset de forma interactiva.
npm run changeset
# Consume los changesets: sube la versión y escribe CHANGELOG.md.
npm run version-packages
```

## Ejercicio

1. Añade la prop `loading` a `Button` (muestra un indicador y pone `aria-busy`). Crea su changeset como **minor**. Ejecuta `npm run version-packages`. → `package.json` pasa a 0.2.0 y el changelog tiene la entrada.
2. Simula la v2: elimina `danger` de la receta y crea un changeset **major** que explique cómo migrar. → La versión salta a 1.0.0 (desde 0.x, una major lleva a 1.0.0). No lo subas a la rama si no quieres conservarlo.
3. Escribe un *codemod* mínimo con jscodeshift que reemplace `variant="danger"` por `variant="destructive"`. → Es como Atlassian migró a tokens: un script que propone el cambio y una persona que lo revisa.

## Para la entrevista

«Versiono con semver estricto y Changesets: cada PR declara su impacto y el changelog se escribe para quien consume. Las deprecaciones son minor, con aviso en desarrollo que nombra el reemplazo y fecha de retiro; las eliminaciones son major y van con guía de migración o codemod.»
