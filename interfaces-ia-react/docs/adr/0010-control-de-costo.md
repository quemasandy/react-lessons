# 0010 · Control de costo: tokens, precios configurables y topes

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy pidió controlar el costo («y al final controlar el costo»); la forma es propuesta

## Contexto

El plan gratuito de NVIDIA no cobra, pero tiene límites de uso que NVIDIA no publica con números claros ([preguntas abiertas](../preguntas-abiertas.md)). Si mañana se cambia de proveedor, el mismo panel tiene que mostrar dinero. Y una corrida no debería poder gastar sin freno.

## Decisión

1. **Tokens de cada corrida.** Se usan los que informa el proveedor. Si no los informa, se estiman con unos 4 caracteres por token y la corrida queda marcada como `usageEstimated`, para no presentar una estimación como dato.
2. **Costo estimado.** `PRICE_INPUT_PER_MILLION_USD` y `PRICE_OUTPUT_PER_MILLION_USD`, en 0 por defecto porque NVIDIA gratis no cobra. El costo se guarda con cada corrida.
3. **Tope por corrida.** `RUN_MAX_OUTPUT_TOKENS` (1024 por defecto) viaja en `ChatRequest.maxOutputTokens`, y cada proveedor lo traduce a su parámetro (`max_tokens` en NVIDIA). Si la respuesta llega al tope (`finish_reason: length`), la corrida termina como `limit` y la pantalla lo dice. Reemplaza a la variable `NVIDIA_MAX_TOKENS` de la rebanada 1, porque el tope es del panel y no de un proveedor.
4. **Tope diario.** `DAILY_TOKEN_BUDGET` (100.000 por defecto; 0 es sin tope). Antes de lanzar, si lo usado hoy llega al tope, `POST /api/runs` responde 429 con un mensaje claro. Desde el 80 % la pantalla avisa.
5. **Corridas por minuto.** `@nestjs/throttler` limita `POST /api/runs` a `RUNS_PER_MINUTE` (10 por defecto), por debajo de las 40 por minuto que citan usuarios del foro de NVIDIA.
6. **Vista de costo.** `GET /api/usage` devuelve lo de hoy, el estado del tope, los últimos 14 días y el gasto por skill. Las sumas se hacen en memoria con las corridas de esos 14 días, agrupadas por día local.

## Consecuencias

- El tope diario se revisa al lanzar, no a mitad de una corrida: la última corrida del día puede pasarlo por hasta `RUN_MAX_OUTPUT_TOKENS`.
- Los tokens estimados son aproximados: sirven para el tope, no para una factura.
- El costo de pstack corriendo en Claude Code no entra todavía: llega con la fase de lanzar pstack de verdad.
