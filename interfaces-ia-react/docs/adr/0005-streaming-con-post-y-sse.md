# 0005 · Streaming: POST para crear la corrida y SSE para seguirla

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta; Andy pidió SSE

## Contexto

La respuesta del modelo va en una sola dirección, del servidor al navegador, así que SSE alcanza y no hace falta WebSocket. El navegador trae `EventSource`, que reconecta solo y entiende eventos con nombre, pero solo hace peticiones GET y no puede mandar el encargo en el cuerpo.

## Decisión

1. `POST /api/runs` con `{ skill, input }` crea la corrida, arranca el modelo en segundo plano y devuelve el `id` de inmediato.
2. `GET /api/runs/:id/stream` es un endpoint `@Sse()` que el navegador abre con `EventSource`.
3. Los eventos tienen nombre: `start` (skill, proveedor y modelo), `token` (texto nuevo), `done` (terminada, detenida o cortada por el tope, con duración, tokens y costo) y `run-error` (mensaje claro). Se usa `run-error` y no `error` porque `EventSource` ya usa `error` para los fallos de conexión.
4. Cada corrida guarda sus eventos en un `ReplaySubject` de RxJS: quien se conecte tarde, o el doble montaje de `StrictMode` en desarrollo, recibe todo desde el principio.
5. Al recibir `done` o `run-error`, el frontend cierra el `EventSource` para que no reconecte.
6. `DELETE /api/runs/:id` detiene la corrida: cancela la llamada a NVIDIA con un `AbortController`.

## Consecuencias

- El encargo no viaja en la URL, así que no queda en el historial del navegador ni en registros de acceso.
- Los eventos de cada corrida viven en memoria y se borran 10 minutos después de terminar; la corrida queda guardada en el historial ([ADR 0009](0009-historial-en-sqlite-con-typeorm.md)). Con varias instancias del backend haría falta otro mecanismo, pero el panel corre en local con una sola.
- En desarrollo, el proxy de Vite reenvía el stream sin acumularlo (comprobado: el primer byte llega al instante).
