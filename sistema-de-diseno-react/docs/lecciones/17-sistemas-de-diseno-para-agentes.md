# 17 · Sistemas de diseño para agentes de IA

## Concepto

Los agentes de IA (Claude Code, Cursor, Copilot, Codex) generan interfaz. Sin un sistema en su contexto **inventan componentes**: un botón con otro radio, un azul que no existe, un modal sin título. TJ Pitre lo llama *drift* que llega «un atajo a la vez».

Lo que funciona, según los expertos:

1. **Piezas reales a la vista del agente.** El MCP de Storybook expone historias, docs y pruebas; el MCP y el registry de shadcn le dejan buscar e instalar componentes; Code Connect de Figma le dice qué import corresponde a cada componente del diseño.
2. **Contratos verificables, no párrafos.** «Un componente que la IA puede usar hace más que un párrafo explicando cuándo usarlo» (Design Systems Collective). En la prueba de TJ Pitre, el mismo modelo pasó de 69/100 a 100/100 cuando quedó atado a contratos de componentes (cifras del autor).
3. **Nombres que son instrucciones.** `color.feedback.success` le dice al modelo para qué sirve; `green-500` no.
4. **Reglas en un archivo junto al código.** Romina Kavcic llama «el paso de mayor impacto» a un archivo de reglas para agentes con nombres, patrones, estructura de tokens y decisiones.
5. **Personas al final del circuito.** Murphy Trueman: decide qué es «suficiente para publicar» y quién aprueba lo que genera la IA. Componentes accesibles combinados pueden dar una pantalla inaccesible.

## Por qué este repo ya ayuda a un agente

- **La paleta por defecto de Tailwind está vacía**: un agente que escriba `bg-blue-500` obtiene una clase que no existe.
- **Las pruebas son el contrato**: contraste, axe en cada historia, cableado de `Field`. Un agente que rompa algo lo ve en `npm test`.
- **`data-slot` en cada pieza**: nombres estables para inspeccionar y probar.
- **Tipos derivados de las recetas**: el editor y el agente ven las variantes válidas.

## Dónde está en este repo

- `docs/plantillas/reglas-para-agentes.md`: un borrador de archivo de reglas para agentes. **No está activo**: el `AGENTS.md` de la raíz del repositorio es el de tu curso y no debe mezclarse.

## Ejercicio

1. Lee la plantilla y adáptala. Pruébala: pide a un agente «crea una pantalla de lista de suscripciones usando el sistema» con y sin la plantilla en su contexto. → Compara cuántas clases fuera del sistema usa cada versión (busca colores crudos y radios arbitrarios).
2. Reto: instala el MCP de Storybook en tu editor y repite la prueba. → ¿El agente reutiliza `Table` y `Badge` en lugar de inventarlos?

## Para la entrevista

«Con agentes, el sistema importa más: les doy piezas reales por MCP, contratos verificables como pruebas y tipos, nombres semánticos que sirven de instrucción y un archivo de reglas. La revisión humana decide qué se publica.»
