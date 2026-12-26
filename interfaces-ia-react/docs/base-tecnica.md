# Base técnica

Detalle de lo que está construido en la rebanada 1. El porqué de cada decisión está en los [ADR](adr/README.md) y el dibujo de las piezas en la [arquitectura C4](arquitectura/c4.md).

## API del backend

Todas las rutas cuelgan de `/api`. El backend escucha solo en `127.0.0.1`.

| Método y ruta | Qué hace | Respuesta |
|---|---|---|
| `GET /api/health` | Comprueba que el backend responde | `{ "status": "ok" }` |
| `GET /api/skills` | Catálogo de skills | `[{ "name", "description" }]`, ordenado por nombre |
| `POST /api/runs` | Lanza una skill. Cuerpo: `{ "skill": string, "input": string }` (encargo de 1 a 8000 caracteres) | `201 { "id", "skill", "provider", "model" }`; `400` si el cuerpo no es válido; `404` si la skill no existe |
| `GET /api/runs/:id/stream` | Stream SSE de la corrida | `text/event-stream` con los eventos de abajo; `404` si la corrida no existe o expiró |
| `DELETE /api/runs/:id` | Detiene la corrida | `204` |

## Eventos SSE

Cada evento tiene nombre (`event:`) y su contenido en JSON (`data:`).

| Evento | Cuándo | Contenido |
|---|---|---|
| `start` | Al crear la corrida | `{ runId, skill, provider, model }` |
| `token` | Cada vez que llega texto del modelo | `{ text }` |
| `done` | Al terminar o al detenerse | `{ reason: "completed" \| "cancelled", durationMs, usage }` (`usage` es `null` si el proveedor no lo informa) |
| `run-error` | Si algo falla | `{ message }`, un mensaje en español para mostrar |

Después de `done` o `run-error` el backend cierra el stream y el frontend cierra su `EventSource`. Una corrida terminada se recuerda 10 minutos.

## Qué recibe el modelo

`RunsService.buildMessages` arma dos mensajes:

- **Sistema:** «Sigue esta skill de pstack llamada …», las instrucciones del `SKILL.md` y un aviso de que en esta corrida no hay herramientas, archivos ni repositorio.
- **Usuario:** el encargo tal como lo escribió.

## Proveedores

| Proveedor | Cuándo se usa | Qué hace |
|---|---|---|
| `NvidiaNimProvider` | `LLM_PROVIDER=nvidia`, o hay `NVIDIA_API_KEY` y no se indica proveedor | `POST {NVIDIA_BASE_URL}/chat/completions` con `stream: true`, `max_tokens` y `stream_options.include_usage`; lee `data:` hasta `[DONE]` |
| `FakeProvider` | `LLM_PROVIDER=fake`, o no hay clave | Responde un texto de prueba palabra por palabra, con `FAKE_DELAY_MS` entre palabras |

Errores de NVIDIA que se traducen a mensajes claros: 401 y 403 (clave rechazada), 404 (modelo no encontrado) y 429 (límite de peticiones). Ningún mensaje incluye la clave.

## Variables de entorno

Van en `backend/.env` (plantilla en `backend/.env.example`). Se validan al arrancar con zod en `backend/src/config/env.ts`.

| Variable | Por defecto | Para qué |
|---|---|---|
| `NVIDIA_API_KEY` | vacía | Tu clave de NVIDIA. Sin ella, se usa el proveedor de prueba |
| `LLM_PROVIDER` | según haya clave | `nvidia` o `fake` |
| `NVIDIA_MODEL` | `nvidia/nemotron-3-super-120b-a12b` | Modelo que responde |
| `NVIDIA_MAX_TOKENS` | `1024` | Tope de tokens por respuesta |
| `NVIDIA_BASE_URL` | `https://integrate.api.nvidia.com/v1` | URL de la API |
| `PSTACK_SKILLS_DIR` | `skills-de-ejemplo` | Carpeta de skills, relativa a donde arranca el backend |
| `FAKE_DELAY_MS` | `40` | Pausa entre palabras del proveedor de prueba |
| `PORT` | `3000` | Puerto del backend. Si lo cambias, cambia también el proxy en `frontend/vite.config.ts` |

## Seguridad de la clave

- Solo la lee el backend y solo viaja en la cabecera `Authorization` hacia NVIDIA.
- `backend/.env` está en el `.gitignore` de la raíz del repositorio.
- No hay un reenvío genérico a NVIDIA: solo se lanzan skills del catálogo, con un encargo acotado.
- Pendiente: un límite propio de peticiones, en la fase 3 del [plan](plan.md).

## Monitorización

En esta rebanada se ve, por corrida: estado, proveedor, modelo, duración y tokens. Todas las llamadas al modelo pasan por `LlmProvider`, que es el lugar donde se medirá más en las fases de historial y costo.
