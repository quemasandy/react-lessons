# 01 · Qué es un sistema de diseño (y qué no)

## Concepto

Un sistema de diseño es **un producto interno con clientes internos**: los equipos que construyen pantallas. Tiene cuatro partes y las cuatro importan:

1. **Decisiones**: tokens (color, espacio, radio, tipografía, movimiento) con nombre e intención.
2. **Piezas**: componentes que aplican esas decisiones y resuelven accesibilidad una sola vez.
3. **Reglas**: cuándo usar qué, accesibilidad, contenido, contribución, deprecación.
4. **Proceso**: cómo se propone, revisa, versiona, publica y retira un cambio.

Una librería de componentes es solo la parte 2. Un Figma bonito es solo la parte 1. Sin la 3 y la 4, el sistema se degrada en meses: cada equipo copia, ajusta y diverge.

Brad Frost lo describe como un **ecosistema por capas**: un núcleo (tokens, iconos, componentes base), implementaciones por tecnología (React, iOS…), **recetas** de producto que viven en cada equipo y que pueden «graduarse» al núcleo cuando demuestran valor, y componentes con lógica de negocio que nunca entran al núcleo.

## Por qué lo hacen las empresas

- **Velocidad**: un formulario nuevo se arma con piezas probadas, no desde cero.
- **Consistencia**: el mismo botón en 40 pantallas y 6 equipos.
- **Accesibilidad a escala**: arreglar el foco del `Dialog` arregla todos los diálogos.
- **Cambios baratos**: un rebranding es cambiar a qué primitivo apuntan los semánticos.
- **IA**: los agentes generan mejor interfaz cuando tienen piezas y contratos reales que reutilizar en lugar de inventar.

## Dónde está en este repo

| Parte | Carpeta |
|---|---|
| Decisiones | `tokens/` (fuente) → `src/styles/generated/` (salida) |
| Piezas | `src/components/` |
| Reglas | `src/docs/*.mdx`, `CONTRIBUTING.md`, lecciones 09, 10 y 15 |
| Proceso | `.changeset/`, `CHANGELOG.md`, lecciones 14 y 15 |

## Ejercicio

Abre Storybook (`npm run dev`) y recorre **Patrones → Ajustes de cobro**. Haz una lista de qué piezas del sistema reconoces en esa pantalla y cuál de las cuatro partes (decisiones, piezas, reglas, proceso) no puedes ver en la pantalla. → Deberías identificar al menos 8 componentes y explicar por qué el proceso no se ve pero existe.

## Para la entrevista (20 segundos)

«Un sistema de diseño es un producto interno: tokens con intención, componentes accesibles, reglas de uso y un proceso de versionado y contribución. La librería de componentes es solo una parte; lo que lo hace sostenible es la gobernanza y el semver.»
