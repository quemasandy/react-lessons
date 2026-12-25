# 15 · Gobernanza: contribución, cuándo añadir un componente y cómo medir

## Concepto

La gobernanza responde a cuatro preguntas: **quién decide, cómo se propone un cambio, cuándo algo entra al sistema y cómo se retira**. Sin respuestas escritas, el sistema se llena de excepciones o se vuelve un cuello de botella.

### Modelos de equipo

| Modelo | Cómo funciona | Riesgo |
|---|---|---|
| **Centralizado** | Un equipo dueño construye y decide. | Cuello de botella; se aleja de los productos. |
| **Federado** | Los equipos de producto contribuyen y deciden juntos. | Nadie es dueño de la arquitectura; diverge. |
| **Híbrido** | Núcleo central dueño de arquitectura, herramientas y componentes base; contribución federada donde el beneficio supera el costo. | Exige reglas de contribución claras. |

Nathan Curtis, después de revisar más de 80 sistemas, concluye que *federado a secas no es una opción*: ninguno tuvo éxito sin un núcleo central. Atlassian, por ejemplo, acepta de equipos internos arreglos y mejoras pequeñas que no rompen nada; los componentes nuevos y los cambios grandes los coordina el equipo del sistema.

### Cuándo añadir un componente

Un componente entra al núcleo cuando cumple **las tres**:

1. **Se repite**: al menos tres productos o pantallas lo necesitan (la misma regla que Curtis usa para promover un token).
2. **Es genérico**: no lleva lógica de negocio. `PedidoCard` es una receta de producto; `Card` es del sistema.
3. **Alguien lo mantendrá**: tiene dueño, historias, pruebas y documentación.

Mientras tanto vive como **receta** en el producto. Brad Frost lo llama *graduarse*: la receta demuestra su valor y luego sube al núcleo. Romina Kavcic lo resume como curaduría: «elimina más patrones de los que creas».

### Ciclo de vida

Cada pieza tiene un estado visible: **experimental → estable → deprecada → eliminada**. GitHub Primer lo hace desde 2018 con etiquetas en la documentación.

### Medir

- La **adopción** (cuántas pantallas usan el sistema) es un indicador rezagado. Dan Mall propone medir **qué tan temprano** invitan al equipo del sistema a una iniciativa nueva.
- Pinterest mide el porcentaje de capas de Figma que vienen de la librería, solo en archivos de entrega recientes.
- Into Design Systems + AI: «cada número debe terminar en una acción»; una métrica que no dispara nada es decoración.

### Canales

Horas de consulta, revisión semanal de APIs de componentes, una rotación de «primera respuesta» para dudas (GitHub), crítica quincenal (Atlassian). Lo que importa es que exista un lugar predecible para proponer y preguntar.

## Por qué lo hacen las empresas

El costo de un sistema no es construirlo, es **mantenerlo coherente mientras diez equipos lo usan**. La gobernanza es lo que convierte una librería en un producto.

## Dónde está en este repo

- `CONTRIBUTING.md`: cómo proponer, la lista de comprobación de un componente nuevo, cuándo algo es receta y la política de deprecación.
- `src/patterns/`: el lugar para recetas y pantallas de ejemplo, fuera de `src/index.ts`.
- `CHANGELOG.md` y `.changeset/`: el registro de decisiones públicas.

## Ejercicio

1. Lee `CONTRIBUTING.md` y aplícalo a una propuesta real: `Pagination` (la tabla del panel de operaciones la necesita). Escribe la propuesta como si fuera un issue: problema, quién lo necesita, API propuesta, accesibilidad. → ¿Pasa los tres criterios o debe ser receta?
2. Escribe una decisión de arquitectura (ADR) de media página en `docs/decisiones/0001-radix-como-primitiva.md`: contexto, opciones (Radix, Base UI, React Aria), decisión y consecuencias. → Es lo que Romina Kavcic recomienda guardar junto al código.

## Para la entrevista

«Prefiero un modelo híbrido: un núcleo dueño de la arquitectura y contribución abierta con reglas claras. Un componente entra cuando se repite, es genérico y tiene dueño; si no, vive como receta en el producto. Mido qué tan temprano nos consultan, no solo la adopción.»
