# 03 · Del evento a la pantalla

Un setter solicita una actualización. El código que ya se está ejecutando conserva su instantánea. Esta propiedad explica por qué leer una variable inmediatamente después de su setter entrega el valor anterior y por qué una función asincrónica puede recordar una selección pasada.

```mermaid
flowchart TD
  Click[Evento] --> Cola[Actualizaciones en cola]
  Cola --> Calculo[Render puro de componentes]
  Calculo --> Identidad[Reconciliación por tipo, posición y key]
  Identidad -->|trabajo reemplazado| Calculo
  Identidad --> Commit[Commit de los cambios necesarios al DOM]
  Commit --> Layout[Refs y efectos de layout]
  Layout --> Paint[El navegador puede pintar]
  Commit --> Effects[Efectos pasivos después del commit]
```

La reconciliación forma parte del trabajo de render. El commit aplica diferencias. Es posible ejecutar componentes sin modificar nodos. Los efectos pasivos no ofrecen una garantía universal sobre su orden frente al pintado. Si una medición debe preceder a la presentación visual, examina `useLayoutEffect`.

## Experimento reproducible

En `/learning?lesson=Snapshot` empieza con una bolsa.

| Acciones en un mismo clic | Cola conceptual | Resultado |
| --- | --- | --- |
| Tres veces `setBags(bags + 1)` | reemplazar por 2, 2, 2 | 2 |
| Tres veces `setBags(n => n + 1)` desde 2 | incrementar, incrementar, incrementar | 5 |
| Cambiar la clave de Tally | desmontar el anterior y crear otro | 1 |

El agrupamiento reduce trabajo intermedio. Los actualizadores se encadenan según su posición en la cola. Deben permanecer puros incluso si en desarrollo Strict Mode repite evaluaciones para revelar mutaciones. Dos clics independientes tienen oportunidades de actualización distintas.

Usa claves distintas para separar identidades de lote. Evita claves aleatorias, pues perderías el foco y las ediciones en cada render. Si una edición debe sobrevivir a cambios de selección, súbela al padre o guárdala por identificador.

**Lectura.** [`features/learning/Snapshot.tsx`](../web/src/features/learning/Snapshot.tsx), [`features/product/Details.tsx`](../web/src/features/product/Details.tsx) y [Render and Commit](https://react.dev/learn/render-and-commit).

**Entrevista.** ¿Implica cada render que hubo cambios visibles? Explica un caso con una consulta que devuelve los mismos nombres. **Ejercicio.** Predice el resultado de reemplazar por 7, incrementar dos veces y reemplazar por la cantidad inicial. Implementa la secuencia y añade una prueba.
