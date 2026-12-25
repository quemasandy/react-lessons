# 16 · Cómo trabajan los mejores

Investigación del 25 de diciembre de 2026 sobre qué dicen los expertos en sistemas de diseño con React: sus blogs, documentación pública, charlas transcritas y newsletters de Substack. **X (Twitter) y LinkedIn no se pudieron leer** porque exigen una sesión iniciada; nada de esta lección sale de ahí. Los informes completos, con cada fuente y lo que no se pudo verificar, están en `docs/investigacion/`.

## Las ocho conclusiones

1. **Primitivas headless + estilos propios + el código es tuyo.** shadcn/ui se define como «la forma de construir *tu* librería de componentes». Desde julio de 2026 su base por defecto es Base UI (1.0 en febrero de 2026); Radix sigue soportado y React Aria es base de primera clase. Chakra v3 copia el modelo con fragmentos que se copian al proyecto.
2. **Los tokens ya tienen estándar.** DTCG 2025.10 es la primera versión estable (28 de octubre de 2025). Style Dictionary, Terrazzo y Tokens Studio lo implementan; Figma anunció importación y exportación nativas, con huecos en tokens compuestos.
3. **Dos o tres capas, primitivos privados, fuente de verdad en Git**, no en Figma (Thoughtworks, Brad Frost, Nathan Curtis).
4. **El CSS-in-JS de runtime se va.** styled-components en mantenimiento desde marzo de 2025. Tailwind v4, CSS Modules o *zero-runtime*. Josh Comeau: no migres si tu rendimiento ya está bien.
5. **Storybook es el banco de trabajo**: pruebas de componentes con Vitest, accesibilidad con axe, regresión visual con Chromatic y, desde la 10.3, un servidor MCP para agentes.
6. **Gobernanza híbrida**: núcleo central con contribución federada opcional (Curtis). Medir lo temprano que te consultan, no solo la adopción (Dan Mall).
7. **Semver estricto con Changesets**: deprecaciones minor, eliminaciones major (Primer React).
8. **La era de los agentes hace al sistema más importante, no menos.** «Infraestructura legible por máquinas» (Brad Frost); contratos verificables en lugar de reglas en prosa (TJ Pitre, Design Systems Collective).

## Las voces que vale la pena seguir

| Persona | Por qué | Para empezar |
|---|---|---|
| **Brad Frost** | Atomic Design; ecosistema por capas; sistemas para agentes | [The design system ecosystem](https://bradfrost.com/blog/post/the-design-system-ecosystem/) |
| **Nathan Curtis** (EightShapes) | Gobernanza, nombres de tokens, specs → código | [The Fallacy of Federated Design Systems](https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542) · [Naming Tokens](https://nathanacurtis.substack.com/p/naming-tokens-in-design-systems-9e86c7444676) · [Generating Code from Figma via Specs](https://nathanacurtis.substack.com/p/generating-code-from-specs) |
| **Dan Mall** | Diseño y desarrollo en ida y vuelta; métricas | [Hot Potato Process](https://danmall.com/posts/hot-potato-process) · [Una métrica mejor que la adopción](https://danmall.com/posts/in-search-of-a-better-design-system-metric-than-adoption/) |
| **shadcn** | El modelo «el código es tuyo», registry, MCP | [Documentación](https://ui.shadcn.com/docs) · [Base UI por defecto](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) |
| **Equipo de React Aria** (Adobe) | La accesibilidad más profunda | [react-aria.adobe.com](https://react-aria.adobe.com/) |
| **Segun Adebayo** | Chakra, Ark UI, Zag.js, Panda | [Chakra v3](https://chakra-ui.com/blog/announcing-v3) |
| **Chance Strickland** (Radix) | Headless y usar la plataforma | [Entrevista en Software Engineering Daily](https://softwareengineeringdaily.com/wp-content/uploads/2025/11/SED1871-Radix-UI.txt) |
| **Josh W. Comeau** | CSS y React Server Components | [CSS in RSC](https://www.joshwcomeau.com/react/css-in-rsc/) |
| **Kent C. Dodds** | Pruebas | [The Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications) |
| **Andreas Kutschmann** (Thoughtworks) | Arquitectura de tokens | [Design token-based UI architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html) |
| **Amy Hupe** | Contenido dentro del sistema | [Integrating content with your design system](https://clearleft.com/thinking/integrating-content-with-your-design-system) |
| **Romina Kavcic** (Substack) | Estrategia, IA, documentación automatizada | [Cómo construiría un sistema en 2026](https://learn.thedesignsystem.guide/p/how-id-build-a-design-system-if-i) |
| **TJ Pitre** (Substack «Slot Machine») | Contratos de componentes, drift, agentes | [Use AI to Need Less AI](https://southleft.substack.com/p/use-ai-to-need-less-ai) |
| **Murphy Trueman** (Substack, ahora en su blog) | Componentes como APIs, deprecación | [What I stole from API documentation](https://murphytrueman.substack.com/p/what-i-stole-from-api-documentation) |
| **Design Systems Collective** (Substack) | Curaduría semanal | [#93 Tokens por su función, no por su número](https://designsystemscollective.substack.com/p/picking-a-token-by-its-job-or-by) |

## Sus flujos de trabajo

### Diseño → código

1. Diseño y desarrollo se pasan la idea de ida y vuelta durante todo el ciclo (Dan Mall), no una entrega única.
2. En Figma: variables y componentes consistentes; «Check designs» marca valores sueltos.
3. **Code Connect** une cada componente de Figma con su import real; el **MCP de Figma** lleva ese contexto al editor (Ana Boyer, Figma).
4. Implementación sobre primitivas headless y revisión en un Storybook publicado por PR (Polaris).
5. Nathan Curtis va más lejos: genera desde las specs de Figma un esqueleto por componente (contrato tipado, estilos, historias) y usa la regresión visual contra Figma como lista de pendientes. Su principio: «ajusta el código al contrato, no al catálogo».

### Pipeline de tokens (GitHub Primer)

- Fuente en JSON5 con `$value`, `$type` y `$extensions` (formato DTCG) en `src/tokens`.
- Metadatos de Figma (colección, modo, alcance) dentro de `$extensions` para sincronizar.
- Style Dictionary compila CSS en capas base y funcional.
- Temas claro, oscuro, alto contraste, daltonismo y atenuado como *overrides*.
- Linter de nombres de tokens y Changesets para versionar.

**Este repo replica ese flujo a escala de aprendizaje**: `tokens/*.json5` → `scripts/build-tokens.mjs` → CSS y JSON → pruebas de contraste y arquitectura.

### Publicación

Un changeset por PR con reglas de patch/minor/major → un bot comprueba que exista → PR «Version Packages» → publicación en npm y GitHub Release (Primer).

### Gobernanza

Núcleo central + contribución con reglas (Curtis, Atlassian); horas de consulta, revisión semanal de APIs y rotación de soporte (GitHub); decisiones registradas junto al código (Kavcic).

### Cambios de plataforma

Shopify Polaris pasó a **Web Components** para todas sus superficies (estable desde el 1 de octubre de 2025): sin runtime de React en extensiones, un solo set de componentes y mejor encaje con LLM. Romina Kavcic lo recomienda solo para organizaciones grandes que comparten entre frameworks; para un equipo de React, shadcn/Radix/Base UI.

## Ejercicio

Elige **una** voz de la tabla, lee la fuente enlazada completa y escribe en `docs/notas/` tres ideas con tus palabras y una cosa que cambiarías en este repo por ella. → Luego hazla: un PR pequeño con su changeset.
