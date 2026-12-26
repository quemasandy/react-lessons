# 0002 · Primera rebanada: lanzar una skill y ver la respuesta en vivo

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy

## Contexto

La especificación de producto tiene cuatro objetivos: lanzar, ver, entender y controlar el costo. El plan proponía empezar por un panel de solo lectura. Andy eligió otro orden: arrancar con «una rebanada vertical, chiquita pero completa», que lance una sola skill de pstack desde el panel y muestre la respuesta en vivo, con NestJS hablando con NVIDIA y mandando el streaming por SSE, y React con Vite mostrándolo. Después vienen entender (el historial de cada corrida) y controlar el costo.

## Decisión

La primera entrega hace esto de punta a punta:

1. El panel lista las skills de una carpeta (las de ejemplo o las reales de pstack).
2. El usuario elige una, escribe su encargo y la lanza.
3. El backend arma los mensajes (las instrucciones de la skill como mensaje de sistema y el encargo como mensaje del usuario) y se los manda a NVIDIA NIM con streaming.
4. El navegador recibe el texto por SSE a medida que llega, y puede detener la corrida.

**Qué significa «lanzar una skill» en esta rebanada.** pstack corre normalmente dentro de Claude Code o Cursor, con herramientas, archivos y subagentes, y con los modelos de esas herramientas. Esta rebanada no hace eso: envía las instrucciones de la skill a un modelo de NVIDIA y muestra la respuesta. Funciona bien con las skills que solo trabajan sobre texto (por ejemplo `sharpen`, `bro`, `in-your-own-words`, `teach`) y se queda corta con las que necesitan el repositorio (por ejemplo `poteto-mode` o `interrogate`). La pantalla lo dice.

## Consecuencias

- Andy ve el ciclo completo (React, NestJS, NVIDIA, SSE) en la primera entrega.
- Lanzar pstack «de verdad», con Claude Code sin interacción, queda para una fase posterior del [plan](../plan.md).
- Las corridas vivían en memoria y se perdían al reiniciar el backend. El historial llegó en la fase siguiente ([ADR 0009](0009-historial-en-sqlite-con-typeorm.md)).
