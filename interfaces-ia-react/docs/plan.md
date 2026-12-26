# Plan del proyecto

Plan para construir el panel web de pstack como proyecto de aprendizaje de React y NestJS. Parte de la [especificación de producto](https://claude.ai/artifact/Ecjv5M8YM2yyvsmEgzLWYd) y de la [guía de pstack](https://claude.ai/artifact/EUpK1X4QyfLQ3o1sMCeG1T).

> Todo este documento es **propuesta**, salvo lo marcado como decisión de Andy. Las prioridades de la especificación también son propuestas.

## La idea en tres frases

Primero un panel que **solo lee** lo que pstack ya deja en disco: las corridas, su costo en tokens y sus decisiones con evidencia. Después el panel **lanza** corridas con un buen encargo, luego las **sigue en vivo** y deja intervenir, y al final **compara** con y sin pstack. Cada fase termina con algo que funciona de punta a punta y enseña una pieza nueva de React y de NestJS.

## Lo que ya está decidido por Andy

- Es una herramienta para lanzar, monitorizar, entender y controlar el costo de las corridas de pstack, pensada como producto para cualquier dev que use pstack.
- El backend es NestJS.
- El modelo propio del panel es la API gratuita de NVIDIA NIM.
- Es un proyecto separado del simulador de entrevistas.

## Un punto de arquitectura que cambia el plan

**NVIDIA NIM no es quien ejecuta pstack.** pstack corre dentro de Claude Code o Cursor con sus propios modelos (en Claude Code solo modelos Claude). El panel no puede sustituir esos modelos por NIM. NIM vive en el panel como **ayudante**: sugerir la skill (R1), revisar el encargo (R2), resumir en llano (R16) y clasificar lo que espera al usuario (R8). Esto sale de la guía de pstack y es inferencia, no algo que el repo diga con esas palabras.

Consecuencia: **el costo que importa (R17) es el de Claude**, y sale de los campos de uso de los transcripts, no de NIM.

**El panel tiene que correr donde corre pstack** (propuesta). Los datos viven en la máquina del dev: transcripts en `~/.claude/projects/<proyecto>/<sesión>.jsonl` con su carpeta `subagents/`, la bitácora `decisions.tsv` o `.audit/<tarea>.tsv`, la regla de modelos en `~/.claude/rules/pstack-models.md` y el catálogo en los `SKILL.md` del plugin. Un backend en la nube no los ve.

## Fases

Cada fase lista lo que entrega, los requerimientos de la especificación que cubre, lo que enseña y las decisiones de arquitectura que toma.

### Fase 0 · Base que conversa con NIM

**Entrega:** `web` (React + Vite) y `api` (NestJS) arrancan juntos. Una pantalla mínima envía una pregunta y ve la respuesta de NIM llegar palabra por palabra.

**Cubre:** ningún requerimiento todavía; prepara R1, R2, R8 y R16.

**Enseña:**
- React: componentes, estado con `useState`, formularios controlados, leer un stream con `fetch`.
- NestJS: módulos, controladores, servicios, inyección de dependencias, `ConfigModule`, el decorador `@Sse()`.

**Decide:**
- Carpetas `interfaces-ia-react/web`, `interfaces-ia-react/api` y `interfaces-ia-react/shared` para los tipos que usan ambos lados.
- La capa `LlmProvider` con `NvidiaNimProvider` como primera implementación (ver [base técnica](base-tecnica.md)).
- El backend escucha solo en `localhost` y la clave vive en `.env`.

### Fase 1 · Rebanada vertical de solo lectura (primer MVP)

**Entrega:** una lista de las corridas de pstack de la máquina (fecha, proyecto, playbook, estado final, tokens) y una página de detalle con la bitácora de decisiones como línea de tiempo y su costo en tokens por agente. Cada decisión aprobada sin evidencia sale marcada.

**Cubre:** R6 (sin el "en curso"), R12, R13 y R17.

**Por qué empieza aquí:** es lo de valor alto y dificultad baja según la guía. No gasta tokens, no puede romper nada y prueba la parte más frágil del proyecto, que es leer los transcripts.

**Enseña:**
- React: listas con `key`, React Router (lista y detalle), TanStack Query para pedir y cachear datos, estados de carga y error, tablas.
- NestJS: leer archivos con `fs`, DTOs y validación, pruebas unitarias con archivos de ejemplo.

**Decide:**
- Una interfaz `PstackSource` con una primera implementación `ClaudeCodeSource`. Todo el parseo de `.jsonl` y `.tsv` vive ahí, porque el formato de los transcripts no es un contrato y puede cambiar entre versiones.
- Sin base de datos todavía: se lee del disco y se cachea en memoria.
- Se muestran tokens. Pasar tokens a dinero necesita una tabla de precios por modelo configurable, y en un plan de suscripción no hay cobro por token: queda como pregunta técnica.

### Fase 2 · Lanzar bien

**Entrega:** un formulario de encargo con los cinco campos que pide la guía (objetivo, prueba de listo, evidencia, lo que ya sabes, restricciones) y avisos ante los errores típicos. NIM sugiere la skill o el playbook con la razón en una línea. Un botón lanza Claude Code sin interacción en un worktree nuevo, después de una confirmación. La corrida nueva aparece en la lista de la fase 1.

**Cubre:** R1 y R2. Incluye los datos del catálogo (R3) porque R1 los necesita para sugerir.

**Enseña:**
- React: formularios más complejos, validación, mensajes de error por campo, el stream de NIM en la sugerencia.
- NestJS: procesos hijos (`child_process`), un `RunsModule`, `git worktree` desde el backend, manejo de errores de un proceso externo.

**Decide:**
- El modo sin interacción de la CLI de Claude Code (`claude -p`) es el mecanismo de lanzamiento. Qué opciones de salida trae la versión instalada está por comprobar.
- Toda corrida lanzada pide confirmación explícita, porque gasta tokens de Claude.

### Fase 3 · En vivo y con control

**Entrega:** la página de una corrida en curso muestra el playbook, los pasos con su estado, el paso actual y el árbol de subagentes, y se actualiza sola. Avisa cuando algo lleva demasiado sin avanzar. Se puede detener una corrida lanzada desde el panel.

**Cubre:** R6 completo, R7, R9 y R10.

**Enseña:**
- React: `useEffect` con limpieza, suscripción a SSE, actualizar la caché de TanStack Query con eventos, estado derivado.
- NestJS: vigilar archivos que crecen, `Observable` y SSE por corrida, temporizadores.

**Decide:**
- Seguir los `.jsonl` mientras se escriben (por ejemplo con `chokidar`) y reenviar eventos por SSE.
- **Límite honesto de R9:** el panel solo puede detener las corridas que él lanzó, porque es dueño del proceso. "Pausar" y "redirigir" no parecen existir en el modo sin interacción; la propuesta es redirigir como detener y relanzar con un encargo nuevo. Por comprobar.

### Fase 4 · Te espera y con o sin pstack

**Entrega:** una bandeja con lo que solo el humano decide (acciones irreversibles, decisiones de producto, PRs por aterrizar) con la recomendación del agente. Un botón que lanza la misma tarea dos veces, con `/poteto-mode` y con un prompt simple, y las pone lado a lado con resultado, tiempo y tokens.

**Cubre:** R8 y R18. Con esto están todos los "Debe" de la especificación.

**Enseña:**
- React: vistas comparativas, componentes reutilizables, estados vacíos.
- NestJS: base de datos local (SQLite con Prisma o TypeORM) para guardar comparaciones e historial.

**Decide:**
- Aquí entra la base de datos, porque una comparación tiene que sobrevivir aunque se borren los worktrees.
- La bandeja sale de la sección Attention de la bitácora y de las respuestas finales. NIM puede clasificar, con la regla de privacidad de abajo.

**Sobre R18:** la especificación lo marca como "Debe", pero cuesta el doble de tokens por cada comparación y depende de las fases 2 y 3. Mi recomendación es mantenerlo en la primera versión pero al final, como está aquí.

### Fase 5 · Lo que lo hace bueno ("Debería")

**Entrega, en este orden:** catálogo con buscador en pantalla (R3), plantillas de encargo (R4), galería de evidencia (R14), topes de gasto con aviso (R19) y tendencias de gasto (R20).

**Enseña:** búsqueda y filtros en React, subida y vista de imágenes, agregaciones en la base de datos, gráficos.

### Después ("Podría")

R5 (aviso de que pstack no conviene), R11 (avisos fuera del panel), R15 (comparador de arena), R16 (resúmenes con NIM), R21 (corridas programadas) y R22 (vista de equipo). R22 obliga a decidir la pregunta 1 de nuevo, porque varias personas no comparten un disco.

## Preguntas abiertas de la especificación y qué fase bloquean

| # | Pregunta | Bloquea | Mi recomendación por defecto (propuesta) |
|---|---|---|---|
| 1 | ¿Local o en la nube? | Fase 1 | **Local.** El backend corre en la máquina del dev porque ahí están los transcripts y la bitácora. La nube solo tiene sentido con la vista de equipo (R22). |
| 2 | ¿Para quién es la primera versión? | Fase 1 | **Solo Andy**, un usuario, sin inicio de sesión. Las rutas a `~/.claude` van en configuración para que otro dev pueda usarlo sin tocar código. |
| 3 | ¿Cursor, Claude Code o ambos? | Fases 1 y 2 | **Claude Code primero.** Tiene CLI sin interacción para lanzar y la guía documenta dónde guarda los transcripts. Cursor entra después como otra implementación de `PstackSource`. Falta saber cuál usas tú hoy. |
| 4 | ¿Las metas de éxito son correctas? | Ninguna | Usar las de la especificación y revisarlas al cerrar la fase 2. |
| 5 | ¿Qué entra en la primera versión? | Alcance de las fases 1 a 4 | Todos los "Debe", entregados en las fases 1 a 4 en ese orden. |
| 6 | ¿Gratis o de pago? | Publicar para otros | Gratis y de código abierto mientras sea de aprendizaje. Si se vuelve producto, cada usuario pone su propia clave del proveedor (ver riesgos). |
| 7 | ¿Cómo se llama? | Ninguna | "Panel de pstack" como nombre de trabajo. |

## Riesgos

- **NIM gratis es solo para prototipos.** La FAQ de NVIDIA dice que el acceso gratuito es para prototipos, investigación, desarrollo y pruebas; usarlo con usuarios reales requiere licencia de NVIDIA AI Enterprise. Para Andy aprendiendo está bien. Para un producto, cada usuario tendría que traer su propia clave o se cambia de proveedor, y por eso existe la capa `LlmProvider`. El límite de 40 peticiones por minuto no está confirmado por NVIDIA ([preguntas abiertas](preguntas-abiertas.md)).
- **El formato de los transcripts puede cambiar.** Se mitiga con una sola capa de parseo y pruebas con archivos de ejemplo guardados.
- **Privacidad del código.** Los transcripts contienen código y decisiones. Mandarlos a NIM es sacar información de la máquina. Propuesta: las funciones que envían transcripts a NIM van apagadas por defecto y se encienden por proyecto. Con código de cliente, como el del trabajo, quedan apagadas.
- **El costo de aprender.** Las mediciones públicas dan entre +48% y +138% de costo con pstack. Las fases 2 a 4 gastan tokens de Claude en cada prueba. Propuesta: presupuesto `small` o `medium` en la regla de modelos y un repo de juguete para las corridas de prueba.
- **Alcance grande para un proyecto de aprendizaje.** Por eso la fase 1 es solo lectura: entrega valor real sin depender de lanzar ni de seguir en vivo, que son las partes difíciles.
- **Disco.** Cada corrida lanzada crea un worktree. Borrarlos siempre pide confirmación.

## Preguntas técnicas nuevas

- ¿Qué opciones de salida tiene `claude -p` en la versión instalada, y sirven para seguir la corrida sin leer el `.jsonl`?
- ¿Dónde escribe pstack la bitácora en tu proyecto real: `decisions.tsv` o `.audit/<tarea>.tsv`?
- ¿Se muestra el costo en tokens, en dólares estimados, o en ambos?
