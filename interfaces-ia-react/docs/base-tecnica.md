# Base técnica

Este documento describe solo la base sobre la que se construirá la interfaz. No define funcionalidades del panel: esas quedan pendientes hasta terminar el estudio de pstack.

Cada sección indica si es **decisión de Andy** o **propuesta**.

## 1. Frontend · React + Vite + TypeScript (propuesta)

- Proyecto en `interfaces-ia-react/web`, creado con la plantilla React + TypeScript de Vite.
- El navegador nunca habla directamente con NVIDIA. Solo llama al backend propio (`/api/...`).
- En desarrollo, el servidor de Vite reenvía `/api` al backend de NestJS con su opción `server.proxy`, así no hace falta configurar CORS al principio.
- Para leer el streaming, la opción más simple es `EventSource` (solo admite GET). Si el mensaje tiene que ir en el cuerpo de la petición, la alternativa es `fetch` con `ReadableStream` leyendo las líneas `data:` a mano. Cuál usar se decide al implementar (ver preguntas abiertas).

## 2. Backend · NestJS (decisión de Andy)

Proyecto en `interfaces-ia-react/api`. Módulos propuestos:

| Módulo | Responsabilidad |
|---|---|
| `ConfigModule` | Carga variables de entorno (`NVIDIA_API_KEY`, modelo por defecto, URL base). Valida que existan al arrancar. |
| `LlmModule` | Define la interfaz `LlmProvider` y registra la implementación activa. |
| `ChatModule` | Expone los endpoints que usa la pantalla y convierte el stream del proveedor en eventos SSE. |

Lo que pstack necesite del backend (por ejemplo, ejecutar o registrar skills) se añadirá como módulos nuevos cuando se decidan las funcionalidades.

## 3. Streaming por SSE (propuesta)

**Por qué SSE:** la respuesta del modelo va en una sola dirección (servidor → navegador), y SSE funciona sobre HTTP normal, sin el protocolo extra de WebSocket. NVIDIA ya responde en ese mismo formato, así que el backend solo tiene que reenviar los trozos.

**Flujo:**

1. El navegador pide una respuesta al backend.
2. NestJS llama a NVIDIA con `stream: true`.
3. NVIDIA responde con `Content-Type: text/event-stream`. Cada trozo llega como una línea `data: {...}` con un `ChatCompletionChunk`, y el final llega como `data: [DONE]` (según la referencia de la API de NVIDIA).
4. El backend extrae el texto nuevo de cada trozo y lo reenvía al navegador como evento SSE. NestJS lo permite con el decorador `@Sse()` devolviendo un `Observable`.
5. Si el usuario cierra la pestaña o cancela, el backend aborta la llamada a NVIDIA (`AbortController`) para no gastar peticiones.

**Eventos propuestos hacia el navegador:**

| Evento | Contenido |
|---|---|
| `token` | El texto nuevo que llegó |
| `done` | Fin de la respuesta (con uso de tokens si NVIDIA lo envía) |
| `error` | Mensaje de error legible, por ejemplo cuando NVIDIA responde 429 por límite de peticiones |

## 4. Capa de proveedor cambiable (propuesta)

El resto del backend no conoce a NVIDIA. Solo conoce esta interfaz:

```ts
// Contrato que cumple cualquier proveedor de modelos
export interface LlmProvider {
  // Nombre corto del proveedor, para registros y monitorización
  readonly name: string;
  // Envía la conversación y devuelve los trozos de texto a medida que llegan
  streamChat(request: ChatRequest, signal: AbortSignal): AsyncIterable<ChatChunk>;
}
```

- `NvidiaNimProvider` es la primera implementación (decisión de Andy: NVIDIA NIM gratis).
- Cambiar de proveedor (otro servicio, o un modelo local) es escribir otra clase y cambiar una variable de entorno, sin tocar `ChatModule` ni el frontend.
- Datos de NVIDIA comprobados en su referencia de API: URL `https://integrate.api.nvidia.com/v1/chat/completions`, autenticación `Authorization: Bearer <clave>`, parámetro `stream` que envía los trozos como SSE. Ejemplo de id de modelo: `nvidia/nemotron-3-super-120b-a12b`.
- La página de referencia no dice explícitamente que el endpoint alojado sea compatible con el SDK de OpenAI. Aunque el formato se parece mucho, la propuesta es llamar con `fetch` directo hasta comprobarlo.

## 5. Seguridad de la clave (propuesta)

- `NVIDIA_API_KEY` vive solo en el backend, en un archivo `.env` local que está en `.gitignore`. Se deja un `.env.example` sin valores.
- La clave nunca se envía al navegador, nunca se escribe en registros y nunca se sube a Git. Esto coincide con la regla de `AGENTS.md`: «Mantén las claves fuera del navegador, de Git y de los registros».
- El backend no expone un endpoint genérico de reenvío a NVIDIA. Solo endpoints con un propósito concreto, para que nadie pueda usar la clave como proxy abierto.
- Límite propio de peticiones en el backend (por ejemplo con `@nestjs/throttler`) por debajo del límite de NVIDIA, para que el panel no consuma la cuota de golpe.

## 6. Monitorización

Qué se monitoriza y en qué fase está en el [plan](plan.md): los datos salen de los transcripts y la bitácora que pstack deja en disco. Lo único que ya deja preparado la base técnica es que cada llamada al proveedor pase por un solo lugar (`LlmProvider`), donde luego se podrá medir tiempo, tokens y errores.
