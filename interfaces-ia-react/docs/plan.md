# Plan del proyecto

Plan para construir el panel web de pstack como proyecto de aprendizaje de React y NestJS. Parte de la [especificación de producto](https://claude.ai/artifact/Ecjv5M8YM2yyvsmEgzLWYd) y de la [guía de pstack](https://claude.ai/artifact/EUpK1X4QyfLQ3o1sMCeG1T).

> Todo este documento es **propuesta**, salvo lo marcado como decisión de Andy. Las prioridades de la especificación también son propuestas.

## La idea en tres frases

Andy eligió el orden: primero **lanzar y ver** (una skill desde el panel, con la respuesta en vivo), después **entender** (el historial de cada corrida) y al final **controlar el costo**. Las tres fases ya están construidas; lo que sigue es lanzar pstack de verdad. Cada fase termina con algo que funciona de punta a punta y enseña una pieza nueva de React y de NestJS.

## Lo que ya está decidido por Andy

- Es una herramienta para lanzar, monitorizar, entender y controlar el costo de las corridas de pstack, pensada como producto para cualquier dev que use pstack.
- El backend es NestJS.
- El modelo propio del panel es la API gratuita de NVIDIA NIM.
- Es un proyecto separado del simulador de entrevistas.
- El orden de las fases: lanzar y ver, entender, controlar el costo ([ADR 0002](adr/0002-primera-rebanada-lanzar-y-ver.md)).

## Un punto de arquitectura que hay que tener presente

**NVIDIA NIM no es quien ejecuta pstack de verdad.** pstack corre dentro de Claude Code o Cursor, con herramientas, archivos, subagentes y los modelos de esas herramientas (en Claude Code, solo modelos Claude). La rebanada 1 «lanza» una skill enviando sus instrucciones a NIM: sirve para las skills que trabajan sobre texto, no para las que necesitan el repositorio. Esto sale de la guía de pstack y es inferencia, no algo que el repo diga con esas palabras.

Por eso hay dos tipos de corrida en el plan:

- **Corrida en NIM:** la de la rebanada 1. Barata, sin herramientas, útil para afinar encargos, explicar y enseñar.
- **Corrida de pstack:** Claude Code sin interacción en un worktree, con todo pstack. Su costo es de Claude y sale de los transcripts que deja en `~/.claude/projects/<proyecto>/<sesión>.jsonl`. Para leerlos, **el backend tiene que correr en la máquina del dev**.

## Fases

Cada fase lista lo que entrega, los requerimientos de la [especificación](https://claude.ai/artifact/Ecjv5M8YM2yyvsmEgzLWYd) que cubre, lo que enseña y las decisiones de arquitectura que toma.

### Fase 1 · Lanzar y ver (construida)

**Entrega:** el catálogo de skills (ejemplos o pstack real), un formulario para elegir skill y escribir el encargo, la respuesta de NVIDIA NIM llegando palabra por palabra por SSE, un botón para detener y, al terminar, la duración y los tokens. Sin clave, un proveedor de prueba hace lo mismo.

**Cubre:** una primera versión de R1 (elegir la skill, todavía sin sugerencia automática), R3 en su forma mínima (el selector con descripción), R6 y R9 para la corrida actual.

**Enseña:**
- React: componentes, `useState`, `useEffect` con limpieza, `useReducer`, formularios controlados, `EventSource`, pruebas con Testing Library.
- NestJS 12: módulos, controladores, servicios, providers con token y `useFactory`, `@nestjs/config`, validación con zod, `@Sse()` con RxJS, pruebas con Vitest y supertest.

**Decidió:** ver los [ADR 0002 a 0008](adr/README.md).

### Fase 2 · Entender: el historial de cada corrida (construida)

**Entrega:** cada corrida queda guardada en SQLite (skill, encargo, respuesta, estado, duración, tokens y costo) y se puede volver a abrir: una página de lista paginada y una de detalle, que sigue la corrida en vivo si todavía responde y permite volver a lanzarla. Además, el panel lee la bitácora que deja pstack (`decisions.tsv` o `.audit/<tarea>.tsv`) y la muestra como línea de tiempo, con cada decisión sin evidencia marcada y un filtro para ver solo esas.

**Cubre:** R12 y R13, y la base para R16.

**Enseña:**
- React: React Router (lista, detalle, parámetros de ruta, navegar con estado), TanStack Query (claves, caché, invalidación, `keepPreviousData`), tablas y estados vacíos.
- NestJS: TypeORM con SQLite (entidad, repositorio, `forRootAsync`, `forFeature`), paginación con `@Query({ schema })`, ciclo de vida con `onModuleInit`, leer archivos TSV, y pruebas con la app real y SQLite en memoria.

**Decidió:** [ADR 0009](adr/0009-historial-en-sqlite-con-typeorm.md), [0011](adr/0011-bitacora-de-pstack-de-solo-lectura.md), [0012](adr/0012-react-router-y-tanstack-query.md) y [0013](adr/0013-pruebas-con-configuracion-propia.md). Se eligió TypeORM sobre Drizzle porque `@nestjs/drizzle` está en su versión 0.0.2, mientras que `@nestjs/typeorm` sigue la versión 12 de Nest y es una de las formas más usadas de trabajar con bases de datos en Nest. Todavía sin migraciones (`synchronize`).

**Queda para después:** la interfaz `PstackSource` para los transcripts de Claude Code, que llega con la fase 4.

### Fase 3 · Controlar el costo (construida)

**Entrega:** los tokens y el costo estimado de cada corrida al terminar; una página de costo con lo de hoy frente al tope, los últimos 14 días en barras y el gasto por skill; un tope de tokens por corrida que corta la respuesta y lo dice; un tope diario que avisa desde el 80 % y bloquea al llegar; y un límite propio de corridas por minuto.

**Cubre:** R17 y R19.

**Enseña:** `@nestjs/throttler`, respuestas 429 con mensajes propios, sumas por día y por grupo, barras y barra de progreso accesibles con CSS en React, sin librería de gráficos.

**Decidió:** [ADR 0010](adr/0010-control-de-costo.md). Los precios por millón de tokens son configurables y están en 0 porque NVIDIA gratis no cobra; si el proveedor no informa los tokens, se estiman y se marcan como estimados.

### Fase 4 · Lanzar pstack de verdad

**Entrega:** un modo de corrida que ejecuta Claude Code sin interacción (`claude -p`) en un worktree nuevo, con todo pstack, después de una confirmación explícita. El panel sigue la corrida en vivo leyendo su transcript: playbook, pasos y subagentes. Su costo en tokens de Claude entra en la vista de la fase 3. NIM sugiere la skill a partir del encargo.

**Cubre:** R1 completo, R2, R6 a R8 y R10 para corridas reales, R17 para corridas de Claude.

**Decide además:** la interfaz `PstackSource` que aísla la lectura de los transcripts, y el costo de Claude con su propia tabla de precios.

**Enseña:** procesos hijos en Node, vigilar archivos que crecen, `git worktree` desde el backend, árboles de datos en React.

**Decide:**
- Qué opciones de salida de `claude -p` sirven para seguir la corrida (por comprobar en la versión instalada).
- **Límite honesto de R9:** el panel solo puede detener las corridas que él lanzó. «Pausar» y «redirigir» no parecen existir en el modo sin interacción; la propuesta es redirigir como detener y relanzar.

### Fase 5 · Te espera y con o sin pstack

**Entrega:** la bandeja de lo que solo el humano decide (R8) y la comparación de la misma tarea con y sin pstack (R18). Con esto están todos los «Debe» de la especificación.

### Después

Primero los «Debería»: plantillas (R4), galería de evidencia (R14), tendencias de gasto (R20) y catálogo con buscador completo (R3). Luego los «Podría»: R5, R11, R15, R16, R21 y R22. La vista de equipo (R22) obliga a decidir otra vez si el panel es local o en la nube.

## Preguntas abiertas de la especificación y qué fase bloquean

| # | Pregunta | Bloquea | Mi recomendación por defecto (propuesta) |
|---|---|---|---|
| 1 | ¿Local o en la nube? | Fases 2 y 4 | **Local.** El backend corre en la máquina del dev porque ahí están los transcripts y la bitácora. La nube solo tiene sentido con la vista de equipo (R22). |
| 2 | ¿Para quién es la primera versión? | Fase 2 | **Solo Andy**, un usuario, sin inicio de sesión. Las rutas a `~/.claude` van en configuración para que otro dev pueda usarlo sin tocar código. |
| 3 | ¿Cursor, Claude Code o ambos? | Fases 2 y 4 | **Claude Code primero.** Tiene CLI sin interacción para lanzar y la guía documenta dónde guarda los transcripts. Cursor entra después como otra implementación de `PstackSource`. Falta saber cuál usas tú hoy. |
| 4 | ¿Las metas de éxito son correctas? | Ninguna | Usar las de la especificación y revisarlas antes de empezar la fase 4. |
| 5 | ¿Qué entra en la primera versión? | Alcance de las fases 1 a 5 | Todos los "Debe", entregados en las fases 1 a 5 en el orden que eligió Andy. |
| 6 | ¿Gratis o de pago? | Publicar para otros | Gratis y de código abierto mientras sea de aprendizaje. Si se vuelve producto, cada usuario pone su propia clave del proveedor (ver riesgos). |
| 7 | ¿Cómo se llama? | Ninguna | "Panel de pstack" como nombre de trabajo. |

## Riesgos

- **NIM gratis es solo para prototipos.** La FAQ de NVIDIA dice que el acceso gratuito es para prototipos, investigación, desarrollo y pruebas; usarlo con usuarios reales requiere licencia de NVIDIA AI Enterprise. Para Andy aprendiendo está bien. Para un producto, cada usuario tendría que traer su propia clave o se cambia de proveedor, y por eso existe la capa `LlmProvider`. El límite de 40 peticiones por minuto no está confirmado por NVIDIA ([preguntas abiertas](preguntas-abiertas.md)).
- **El formato de los transcripts puede cambiar.** Se mitiga con una sola capa de parseo y pruebas con archivos de ejemplo guardados.
- **Privacidad del código.** Los transcripts contienen código y decisiones. Mandarlos a NIM es sacar información de la máquina. Propuesta: las funciones que envían transcripts a NIM van apagadas por defecto y se encienden por proyecto. Con código de cliente, como el del trabajo, quedan apagadas.
- **El costo de aprender.** Las mediciones públicas dan entre +48% y +138% de costo con pstack. Las fases 4 y 5 gastan tokens de Claude en cada prueba. Propuesta: presupuesto `small` o `medium` en la regla de modelos y un repo de juguete para las corridas de prueba.
- **Alcance grande para un proyecto de aprendizaje.** Por eso cada fase se puede usar sola, y lanzar pstack de verdad, que es lo más difícil, llega después del historial y el costo.
- **`synchronize` de TypeORM.** Renombrar una columna puede borrar sus datos. Antes de que el historial importe, se pasa a migraciones.
- **El historial guarda lo que escribes.** Encargos y respuestas quedan en `backend/data/panel.sqlite`. Con código de cliente, conviene no lanzarlo o borrar ese archivo.
- **Las skills que necesitan el repositorio responden mal en NIM.** La pantalla avisa que la rebanada 1 no ejecuta herramientas. Se resuelve en la fase 4.
- **Disco.** Cada corrida de pstack de la fase 4 crea un worktree. Borrarlos siempre pide confirmación.

## Preguntas técnicas nuevas

- ¿Qué opciones de salida tiene `claude -p` en la versión instalada, y sirven para seguir la corrida sin leer el `.jsonl`?
- ¿Dónde escribe pstack la bitácora en tu proyecto real: `decisions.tsv` o `.audit/<tarea>.tsv`?
- ¿Se muestra el costo en tokens, en dólares estimados, o en ambos?
