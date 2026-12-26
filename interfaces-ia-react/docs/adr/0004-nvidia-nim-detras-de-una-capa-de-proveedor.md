# 0004 · NVIDIA NIM detrás de una capa de proveedor, con un proveedor de prueba

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy eligió NVIDIA NIM gratis; la capa y el proveedor de prueba son propuesta

## Contexto

Andy eligió la API gratuita de NVIDIA NIM («me parece la mejor fuente a la que accedería de forma gratuita»). Según la FAQ de NVIDIA, ese acceso gratuito es para prototipos, investigación, desarrollo y pruebas; usarlo con usuarios reales requiere una licencia de pago. Además, las pruebas y quien clone el repo tienen que poder correr el panel sin una clave.

## Decisión

- El backend solo conoce la interfaz `LlmProvider` (`backend/src/llm/llm-provider.ts`), con un método `streamChat` que devuelve los trozos de texto a medida que llegan.
- `NvidiaNimProvider` llama a `https://integrate.api.nvidia.com/v1/chat/completions` con `fetch`, `Authorization: Bearer <clave>` y `stream: true`, y lee las líneas `data:` hasta `data: [DONE]`, como documenta la referencia de NVIDIA. No se usa el SDK de OpenAI porque la documentación no confirma que el endpoint alojado sea compatible.
- `FakeProvider` responde un texto de prueba palabra por palabra, sin red ni clave.
- `LlmModule` elige uno con `LLM_PROVIDER` (`nvidia` o `fake`). Si no se indica, usa NVIDIA cuando hay clave y el de prueba cuando no.

## Consecuencias

- Cambiar de proveedor (otro servicio o un modelo local) es escribir otra clase y cambiar una variable, sin tocar `RunsModule` ni el frontend.
- El formato de NVIDIA está probado con respuestas simuladas según su documentación. La llamada real a NVIDIA no se pudo probar desde el entorno donde se construyó: Andy la verá la primera vez que ponga su clave.
- Si el panel llega a otros desarrolladores, cada uno tendría que traer su propia clave, o se cambia de proveedor.
