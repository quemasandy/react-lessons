# Base técnica

Detalle de lo que está construido hasta la fase 3: lanzar y ver, historial con bitácora, y control de costo. El porqué de cada decisión está en los [ADR](adr/README.md) y el dibujo de las piezas en la [arquitectura C4](arquitectura/c4.md).

## API del backend

Todas las rutas cuelgan de `/api`. El backend escucha solo en `127.0.0.1`.

| Método y ruta | Qué hace | Respuesta |
|---|---|---|
| `GET /api/health` | Comprueba que el backend responde | `{ "status": "ok" }` |
| `GET /api/skills` | Catálogo de skills | `[{ "name", "description" }]`, ordenado por nombre |
| `POST /api/runs` | Lanza una skill. Cuerpo: `{ "skill": string, "input": string }` (encargo de 1 a 8000 caracteres) | `201 { "id", "skill", "provider", "model" }`; `400` si el cuerpo no es válido; `404` si la skill no existe; `429` si se pasó el límite por minuto o el tope diario |
| `GET /api/runs?limit=20&offset=0` | Una página del historial, de la más nueva a la más vieja (`limit` de 1 a 100) | `{ "items": [RunSummary], "total" }` |
| `GET /api/runs/:id` | Una corrida guardada, completa | La corrida con `input`, `output`, `status`, tokens, costo y fechas; `404` si no existe |
| `GET /api/runs/:id/stream` | Stream SSE de una corrida en curso o recién terminada | `text/event-stream` con los eventos de abajo; `404` si no está en memoria (pasados 10 minutos, está en el historial) |
| `DELETE /api/runs/:id` | Detiene la corrida | `204` |
| `GET /api/usage` | Costo: hoy, tope diario, 14 días y por skill | Ver «Control de costo» |
| `GET /api/audit-logs` | Bitácoras de pstack encontradas | `[{ "id", "project", "file", "rows", "missingEvidence", "lastTs" }]` |
| `GET /api/audit-logs/:id` | Una bitácora con sus filas | Lo mismo más `entries`; `404` para un id desconocido |

## Eventos SSE

Cada evento tiene nombre (`event:`) y su contenido en JSON (`data:`).

| Evento | Cuándo | Contenido |
|---|---|---|
| `start` | Al crear la corrida | `{ runId, skill, provider, model }` |
| `token` | Cada vez que llega texto del modelo | `{ text }` |
| `done` | Al terminar, al detenerse o al llegar al tope | `{ reason: "completed" \| "cancelled" \| "limit", durationMs, usage, usageEstimated, estimatedCostUsd }` |
| `run-error` | Si algo falla | `{ message }`, un mensaje en español para mostrar |

Después de `done` o `run-error` el backend cierra el stream y el frontend cierra su `EventSource`.

## Historial

Cada corrida es una fila de la tabla `runs` en SQLite (`backend/src/runs/run.entity.ts`):

| Campo | Qué guarda |
|---|---|
| `id`, `skill`, `input` | Identificador, skill y encargo |
| `output` | La respuesta completa, armada con los tokens que llegaron |
| `status` | `running`, `completed`, `cancelled`, `limit`, `failed` o `interrupted` |
| `provider`, `model`, `error` | Quién respondió y, si falló, el mensaje |
| `promptTokens`, `completionTokens`, `totalTokens`, `usageEstimated` | Tokens, y si se estimaron |
| `estimatedCostUsd` | Costo con los precios configurados |
| `durationMs`, `createdAt`, `finishedAt` | Tiempos |

La fila se crea al lanzar y se completa al terminar. Al arrancar el backend, las que quedaron en `running` pasan a `interrupted`.

## Control de costo

- **Tokens:** los que informa el proveedor; si no los informa, unos 4 caracteres por token, marcados como estimados.
- **Costo:** `(tokens de entrada × PRICE_INPUT + tokens de salida × PRICE_OUTPUT) / 1.000.000`, en dólares.
- **Tope por corrida:** `RUN_MAX_OUTPUT_TOKENS`, que el proveedor recibe como `maxOutputTokens`. Si la respuesta llega ahí, la corrida termina como `limit`.
- **Tope diario:** `DAILY_TOKEN_BUDGET`. Se revisa antes de lanzar; `budgetState` es `ok`, `near` (80 % o más) u `over`.
- **Límite por minuto:** `RUNS_PER_MINUTE` corridas, con `@nestjs/throttler` en `POST /api/runs`.

`GET /api/usage` devuelve `today`, `dailyTokenBudget`, `remainingTokens`, `budgetState`, `runMaxOutputTokens`, `prices`, `byDay` (los últimos 14 días, incluidos los días sin corridas) y `bySkill` (de la skill que más tokens usó a la que menos).

## Bitácora de pstack

El backend busca `decisions.tsv` y `.audit/*.tsv` en cada carpeta de `PSTACK_AUDIT_DIRS`. Lee las columnas `ts`, `phase`, `decision`, `why`, `evidence` y `result` por su nombre en la cabecera, y marca `missingEvidence` en cada fila sin evidencia. Solo lee; nunca escribe en los proyectos.

## Qué recibe el modelo

`RunsService.buildMessages` arma dos mensajes:

- **Sistema:** «Sigue esta skill de pstack llamada …», las instrucciones del `SKILL.md` y un aviso de que en esta corrida no hay herramientas, archivos ni repositorio.
- **Usuario:** el encargo tal como lo escribió.

## Proveedores

| Proveedor | Cuándo se usa | Qué hace |
|---|---|---|
| `NvidiaNimProvider` | `LLM_PROVIDER=nvidia`, o hay `NVIDIA_API_KEY` y no se indica proveedor | `POST {NVIDIA_BASE_URL}/chat/completions` con `stream: true`, `max_tokens` y `stream_options.include_usage`; lee `data:` hasta `[DONE]` y traduce `finish_reason` |
| `FakeProvider` | `LLM_PROVIDER=fake`, o no hay clave | Responde un texto de prueba palabra por palabra (una palabra cuenta como un token), con `FAKE_DELAY_MS` entre palabras |

Errores de NVIDIA que se traducen a mensajes claros: 401 y 403 (clave rechazada), 404 (modelo no encontrado) y 429 (límite de peticiones). Ningún mensaje incluye la clave.

## Variables de entorno

Van en `backend/.env` (plantilla en `backend/.env.example`). Se validan al arrancar con zod en `backend/src/config/env.ts`.

| Variable | Por defecto | Para qué |
|---|---|---|
| `NVIDIA_API_KEY` | vacía | Tu clave de NVIDIA. Sin ella, se usa el proveedor de prueba |
| `LLM_PROVIDER` | según haya clave | `nvidia` o `fake` |
| `NVIDIA_MODEL` | `nvidia/nemotron-3-super-120b-a12b` | Modelo que responde |
| `NVIDIA_BASE_URL` | `https://integrate.api.nvidia.com/v1` | URL de la API |
| `RUN_MAX_OUTPUT_TOKENS` | `1024` | Tope de tokens de salida por corrida (antes `NVIDIA_MAX_TOKENS`) |
| `DAILY_TOKEN_BUDGET` | `100000` | Tope de tokens por día; `0` es sin tope |
| `RUNS_PER_MINUTE` | `10` | Corridas que se pueden lanzar por minuto |
| `PRICE_INPUT_PER_MILLION_USD` | `0` | Precio por millón de tokens de entrada |
| `PRICE_OUTPUT_PER_MILLION_USD` | `0` | Precio por millón de tokens de salida |
| `DATABASE_PATH` | `data/panel.sqlite` | Archivo del historial; `:memory:` para no guardar nada |
| `PSTACK_SKILLS_DIR` | `skills-de-ejemplo` | Carpeta de skills, relativa a donde arranca el backend |
| `PSTACK_AUDIT_DIRS` | `bitacoras-de-ejemplo` | Carpetas de proyectos con bitácoras, separadas por comas |
| `FAKE_DELAY_MS` | `40` | Pausa entre palabras del proveedor de prueba |
| `PORT` | `3000` | Puerto del backend. Si lo cambias, cambia también el proxy en `frontend/vite.config.ts` |

## Seguridad

- La clave solo la lee el backend y solo viaja en la cabecera `Authorization` hacia NVIDIA.
- `backend/.env` y `backend/data/` están fuera de Git.
- No hay un reenvío genérico a NVIDIA: solo se lanzan skills del catálogo, con un encargo acotado, un tope por corrida, un tope diario y un límite por minuto.
- El navegador nunca manda rutas de archivo: las bitácoras se piden por un id que dio el backend.
- El historial guarda tus encargos y las respuestas en `backend/data/panel.sqlite`. Si escribes ahí código de un cliente, queda en ese archivo y también se envió a NVIDIA.
