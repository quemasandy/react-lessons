# Sistemas de diseño en React: qué dicen los expertos (diciembre 2026)

Investigación de solo lectura: búsqueda web y lectura de páginas públicas. X y LinkedIn no se pudieron leer (ver sección 6). Cada afirmación remite a una página que se leyó. Lo que no se pudo verificar va marcado **(sin verificar)**.

---

## 1. Resumen

- **La arquitectura dominante es "primitivas headless + estilos propios + el código es tuyo".** shadcn/ui se define como "not a component library. It is how you build your component library". Desde julio de 2026 su base por defecto es **Base UI**; Radix sigue soportado y React Aria quedó como base de primera clase. Chakra v3 copia el mismo modelo con sus "snippets" que se copian al proyecto.
- **Los tokens ya tienen estándar:** el formato DTCG **2025.10** es la primera versión estable (28 oct 2025). Style Dictionary, Tokens Studio y Terrazzo son implementaciones de referencia, y Figma anunció en Schema 2025 importación y exportación nativas de variables según DTCG.
- **El consenso es de 2 a 3 capas de tokens** (primitivo → semántico → componente). Los primitivos se mantienen privados cuando es posible, y la fuente de verdad vive en Git, no en Figma (Thoughtworks/martinfowler.com, Brad Frost, Nathan Curtis).
- **El CSS-in-JS de runtime va de salida:** styled-components entró en modo mantenimiento (marzo 2025). La comunidad migró a Tailwind v4 (`@theme` = tokens como variables CSS), a CSS Modules y a opciones zero-runtime (vanilla-extract, Panda). Josh Comeau: no migres si tu rendimiento ya está bien.
- **Storybook es el banco de trabajo estándar.** Desde v9/v10 integra tests de componentes con Vitest, accesibilidad con axe-core (cubre "hasta el 57%" de los problemas WCAG) y pruebas visuales con Chromatic. La 10.3 (abril 2026) añadió un **servidor MCP** para que los agentes de IA reutilicen tus componentes reales.
- **Gobernanza:** Nathan Curtis se retractó del modelo "federado". Lo que funciona es un **equipo central** con contribución federada opcional. Dan Mall propone medir *qué tan temprano* invitan al equipo del sistema, no la "adopción".
- **Las versiones se publican con Changesets y semver estricto.** Primer React es el ejemplo más documentado: reglas explícitas de cuándo un cambio es patch, minor o major.
- **Era IA:** el sistema de diseño se vuelve "infraestructura legible por máquinas" (Brad Frost). Los mecanismos son el registro y el MCP de shadcn, el MCP de Storybook, el MCP de Figma con Code Connect, y archivos de reglas para agentes.

---

## 2. Voces reconocidas

| Persona | Conocida por | Ideas clave (verificadas) | Fuente leída |
|---|---|---|---|
| **Brad Frost** | Atomic Design; consultor | (1) "Design system ecosystem" por capas: núcleo (tokens, iconos, componentes, sitio de referencia), implementaciones por tecnología, **recetas** de producto que pueden "graduarse" al núcleo, y smart components con lógica de negocio. "Solo tan complejo como haga falta." (2) 2026: los sistemas deben volverse "machine-readable infrastructure" o quedarán como "artifacts of a bygone era". | https://bradfrost.com/blog/post/the-design-system-ecosystem/ · https://bradfrost.com/blog/link/agentic-design-systems-in-2026-with-brad-frost/ |
| **Nathan Curtis** (EightShapes) | Gobernanza, modelos de equipo, nombrado de tokens | (1) "The Fallacy of Federated Design Systems": "Federated-only is not a choice". En más de 80 sistemas ninguno tuvo éxito solo con contribución federada; central **y** federado. (2) Taxonomía de nombres: namespace / object / base (category-concept-property) / modifier (variant-state-scale-mode). Los tokens nacen locales y se promueven al nivel compartido cuando unos 3 componentes los necesitan. Tema y modo se tratan como dimensiones separadas. | https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542 · https://nathanacurtis.substack.com/p/naming-tokens-in-design-systems-9e86c7444676 |
| **Jina Anne** | Acuñó "design tokens" con Jon Levine en Salesforce; cofundadora del DTCG | En junio 2026 dejó la co-presidencia del DTCG (ahora es chair emerita) junto con Val Head. Kaelig Deloumeau-Prigent sigue como chair. | https://www.w3.org/community/design-tokens/2026/06/17/thank-you-jina-and-val/ |
| **Dan Mall** | "Design That Scales", SuperFriendly | (1) **Hot Potato Process:** diseño y desarrollo se pasan la idea de ida y vuelta todo el ciclo, en lugar de un handoff de una sola vía. (2) La adopción es un indicador rezagado. Mejor métrica: qué tan temprano se invita al equipo del sistema a una iniciativa. | https://danmall.com/posts/hot-potato-process · https://danmall.com/posts/in-search-of-a-better-design-system-metric-than-adoption/ |
| **Devon Govett / equipo Adobe** | React Aria, React Spectrum | React Aria ofrece más de 50 componentes y hooks headless, probados con lectores de pantalla reales; i18n para más de 30 idiomas, 13 calendarios y RTL; "style-free out of the box", con render props, slots y data attributes. (Que Govett sea el autor de cada texto no se confirmó en la página.) | https://react-aria.adobe.com/ |
| **shadcn** | shadcn/ui | Open code, composición, distribución por CLI y registro, "AI-ready". Cronología: CLI v4 con presets de sistema de diseño y agent skills (mar 2026), Base UI por defecto (jul 2026), React Aria como base (jul 2026). | https://ui.shadcn.com/docs · https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default |
| **Segun Adebayo** | Chakra UI, Ark UI, Zag.js, Panda CSS | Chakra v3 (oct 2024) = Ark UI (headless, basado en statecharts) + "recipes" de variantes inspiradas en Panda + snippets que se copian al proyecto. Cada paleta trae 7 tokens semánticos que se adaptan al modo oscuro. | https://chakra-ui.com/blog/announcing-v3 |
| **Chance Strickland** (WorkOS) | Mantenedor de Radix | Radix es "fairly mature" y WorkOS lo usa en su propio sistema. Consejos: headless para lógica y accesibilidad; usar la plataforma (dialog, details, select personalizable) cuando alcance; no construir escalas de color o iconos propios salvo que sea tu foco. | https://softwareengineeringdaily.com/wp-content/uploads/2025/11/SED1871-Radix-UI.txt |
| **Josh W. Comeau** | Educador CSS/React | El CSS-in-JS de runtime choca con RSC. styled-components 6.3 (ene 2026) añadió soporte RSC, pero el impulso se fue hacia Tailwind. Su recomendación: no migrar si el rendimiento ya es bueno. | https://www.joshwcomeau.com/react/css-in-rsc/ |
| **Kent C. Dodds** | Testing Library, "testing trophy" | "The more your tests resemble the way your software is used, the more confidence they can give you." Prioriza los tests de integración sobre los unitarios. | https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications |
| **Diana Mounter** (ex-GitHub Primer) | Construyó el equipo de Primer | Post de 2018 (autoría inferida del perfil @broccolini): empezar pequeño resolviendo dolor real; etiquetas de estado (stable, experimental, deprecated); rotación "First Responder"; monorepo y builds alfa por PR; revisión semanal de API de componentes. | https://medium.com/@broccolini/c8e5378d2542 |
| **Lukas Oppermann** (GitHub Primer) | Tokens y Figma | Artículos "The ultimate Design Token setup" (2024) y "Design tokens with confidence" (ene 2026, alinearse al estándar DTCG). Este último es solo para miembros y se leyó solo la introducción. | https://lukasoppermann.medium.com/ · https://uxdesign.cc/design-tokens-with-confidence-862119eb819b |
| **Amy Hupe** | Contenido en sistemas de diseño (ex-GOV.UK) | Panel de Clearleft (2021): poner la guía de contenido dentro de la doc de cada componente, usar texto realista en los ejemplos, planear la localización temprano y añadir solo lo que puedas mantener. | https://clearleft.com/thinking/integrating-content-with-your-design-system |
| **Andreas Kutschmann** (Thoughtworks) | Artículo de referencia sobre tokens | Capas option / decision / component; los option tokens se mantienen privados (con filtros de Style Dictionary); pipeline check → build → test → publish → notify. | https://martinfowler.com/articles/design-token-based-ui-architecture.html |
| **Ana Boyer** (Figma) | Design advocate | "Design systems + MCP = productivity coefficient" para la IA: Code Connect, sintaxis de código en variables, anotaciones de accesibilidad y un archivo de reglas para agentes. | https://www.figma.com/blog/design-systems-ai-mcp/ |

No verificados con contenido propio leído: Colm Tuite, Pedro Duarte, Alex Reardon, Yesenia Perez-Cruz (solo se confirmó que existe su libro *Expressive Design Systems*, A Book Apart), Jan Toman, Louis Chenais, Michael Chan y Dominic Nguyen (aparece solo como coanfitrión del webinar de Brad Frost con Storybook).

---

## 3. Mejores prácticas

### 3.1 Arquitectura de componentes
- **Headless + estilos propios.** Radix, Base UI, React Aria y Ark resuelven el comportamiento y la accesibilidad, y tú pones la marca (Strickland, React Aria). Para un equipo pequeño, partir de MUI, Chakra o Base UI suele rendir más que construir desde cero (Pragmatic Engineer, ene 2026, parcialmente tras paywall): https://newsletter.pragmaticengineer.com/p/design-systems-for-software-engineers
- **"Own the code" vs paquete npm.** shadcn copia el código a tu repo y distribuye con un registro y CLI; los registros privados se declaran en `components.json` con namespace (`@acme`) y token de autenticación: https://ui.shadcn.com/docs/mcp. Brad Frost, en cambio, recomienda publicar cada capa del núcleo como **paquete versionado** para que los productos actualicen con facilidad. Ambos modelos coexisten: copiar da libertad, el paquete da actualizaciones centralizadas.
- **Composición y polimorfismo.**
  - Radix usa `asChild`: clona al hijo y le inyecta props y comportamiento. El componente propio debe esparcir props y reenviar el ref, y los `asChild` se pueden anidar (Tooltip > Dialog > Button): https://www.radix-ui.com/primitives/docs/guides/composition
  - Base UI usa `render={<MyButton/>}` o la forma función `(props, state)`. Fusiona clases, estilos, handlers y refs: https://base-ui.com/react/handbook/composition
- **Compound components.** El patrón por partes (Root/Trigger/Content) es el estándar de Radix, Base UI y Ark. Strickland lo vincula al modelo de React y a Reach UI.
- **Controlado vs no controlado:** no encontré una fuente experta leída que lo trate específicamente **(sin verificar)**. Las librerías citadas exponen ambos modos (`value`/`defaultValue`) por convención.

### 3.2 Variantes y estilos
- **cva:** `variants`, `compoundVariants` (se aplican cuando todas las condiciones coinciden) y `defaultVariants`: https://www.mintlify.com/joe-bell/cva/getting-started/compound-variants. Que shadcn lo use internamente es conocido, pero no se verificó en una página leída.
- **tailwind-variants:** añade `slots` para estilar componentes de varias partes con variantes por slot y `compoundSlots`: https://www.tailwind-variants.org/docs/slots.md. Chakra y Panda ofrecen el equivalente ("recipes" y "slot recipes").
- **Tailwind v4:** `@theme` define los tokens como variables CSS que además generan utilidades. Los namespaces (`--color-*`, `--spacing-*`, `--radius-*`…) se pueden reemplazar con `--color-*: initial`. Un `theme.css` se puede compartir como paquete en un monorepo: https://tailwindcss.com/docs/theme
- **Declive del CSS-in-JS de runtime.** styled-components está en mantenimiento desde el 17 mar 2025 y su mantenedor no lo recomienda para proyectos nuevos. Sanity lo mantiene en un fork y migra a **vanilla-extract**: https://www.sanity.io/engineering/cut-styled-components-into-pieces-this-is-our-last-resort. Adobe Spectrum 2 usa una "style macro" que solo acepta valores de token de Spectrum 2 (los estilos se procesan en build): https://react-spectrum.adobe.com/style-macro

### 3.3 Tokens
- **Capas.** Option/primitivo → decision/semántico → componente. Empezar con dos capas si las decisiones ya están estables; más capas mejoran la experiencia de desarrollo pero cuestan mantenimiento (Kutschmann). Brad Frost: arquitectura multinivel para soportar multimarca, modo oscuro y rediseños.
- **Nombrado.** Vocabulario controlado y sin homónimos; orden fijo namespace → base → modifier; separar tema de modo (Curtis). En Primer el patrón es `[category]-[semantic]-[variant]`, por ejemplo `bgColor-danger-emphasis` emparejado con `fgColor-onEmphasis`. Primer prohíbe usar `bgColor-black/white` y pide alternativas semánticas: https://unpkg.com/@primer/primitives@11.10.0/DESIGN_TOKENS_SPEC.md
- **Formato DTCG 2025.10 (estable).** Incluye theming y multimarca sin duplicar archivos, color moderno (P3, Oklch), alias y herencia, y salida multiplataforma. Hay además un "Resolver Module" para combinar temas: https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ · https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/ (solo se vio el título).
- **Figma → código.** En Schema 2025 Figma anunció importación y exportación nativas de variables según DTCG, "extended collections" para multimarca, slots, "Check designs" (un linter de valores sueltos) y su servidor MCP en beta: https://www.figma.com/blog/schema-2025-design-systems-recap/. Límite reportado en dev.to: la exportación nativa aún no cubre los tokens compuestos y pierde `description`, y las variables FLOAT no llevan unidad: https://dev.to/slafleche/even-figma-isnt-sure-about-its-own-design-tokens-4mko
- **Fuente de verdad en Git, no en la herramienta de diseño.** Tokens Studio sincroniza en ambos sentidos con Git (Kutschmann).

### 3.4 Accesibilidad
- Usar primitivas probadas con lectores de pantalla reales (React Aria sigue las ARIA Authoring Practices de W3C).
- **Storybook addon-a11y (axe-core).** Modos `error`, `todo` y `off`; `runOnly` permite apuntar a WCAG 2.2 AA. Estrategia recomendada: `error` global, marcar con `todo` lo que ya falla, arreglar primero los componentes base como Button e iterar. Lo automático detecta "hasta el 57%" de los problemas WCAG, así que la revisión manual sigue siendo necesaria: https://storybook.js.org/docs/writing-tests/accessibility-testing
- Figma recomienda **anotaciones de accesibilidad** en los diseños para que lleguen al código generado (Boyer).

### 3.5 Documentación y testing
- **Storybook 9** (jun 2025): component tests con Vitest, a11y, pruebas visuales (Chromatic), cobertura y un "test widget": https://storybook.js.org/blog/storybook-9/
- **Storybook 10** (oct 2025): solo ESM, `sb.mock` y CSF Factories (en preview, estable previsto en la 11): https://storybook.js.org/blog/storybook-10/
- **Storybook 10.3** (abr 2026): MCP con toolsets Dev, Docs y Test para agentes: https://storybook.js.org/blog/storybook-10-3/
- **Publicar Storybook en cada PR** para que diseño, producto y QA revisen en el navegador. Shopify Polaris lo hacía así: https://storybook.js.org/tutorials/design-systems-for-developers/react/en/review
- **Testing Library:** probar por la API pública (props, eventos, salida renderizada), no por la implementación (Dodds).
- **Contenido:** guía de contenido dentro de la doc del componente (Hupe). Instrumentar analíticas dentro de los componentes compartidos (Pragmatic Engineer).

### 3.6 Release y gobernanza
- **Changesets en Primer React.** Todo PR que cambie la API pública o el comportamiento lleva un changeset.
  - patch = bug, estilo o tipos incorrectos.
  - minor = componente o prop nueva, **deprecaciones**.
  - major = eliminar props o componentes, estrechar tipos.
  - Un bot verifica el changeset, el PR "Version Packages" publica en npm y crea el GitHub Release.
  - https://tessl.io/registry/skills/github/primer/react/changesets
- **Ciclo de vida.** Etiquetas de estado visibles (Primer 2018: stable, experimental, deprecated). Atlassian publica "release phases", pero esa página no cargó **(sin verificar)**.
- **Modelos de contribución.**
  - Equipo central con contribución federada opcional; la mayoría de los componentes de producto **no** pertenecen al sistema (Curtis).
  - Atlassian acepta de internos solo fixes y mejoras pequeñas no rompientes; los componentes nuevos y los cambios mayores los coordina el equipo: https://atlassian.design/contribution
- **Cuándo añadir un componente.** Las recetas de producto se "gradúan" al núcleo cuando demuestran valor (Frost); un token se promueve cuando unos 3 componentes lo necesitan (Curtis).
- **Métricas.**
  - Pinterest Gestalt mide el porcentaje de capas de Figma que vienen de la librería, solo en archivos de "handoff" recientes, con su herramienta FigStats: https://www.designsystems.com/how-pinterests-design-systems-team-measures-adoption
  - Dan Mall propone medir qué tan temprano se involucra al equipo del sistema.
- **Sistema como producto.** El caso para pedir headcount se gana mostrando resultados entregados (Mounter). Frost: "las relaciones humanas determinan el éxito".

### 3.7 IA y agentes
- **shadcn MCP:** los agentes buscan e instalan componentes de registros públicos y privados (Claude Code, Cursor, VS Code Copilot, Codex). shadcn/skills da contexto a los agentes (CLI v4).
- **Storybook MCP:** los agentes ven historias, docs y tests reales y ejecutan tests para autocorregirse.
- **Figma MCP + Code Connect:** mapear componentes de Figma a código real para que el agente reutilice en lugar de inventar.
- **Polaris:** se rehízo sobre Web Components en parte por ser adecuado para flujos con LLM; su documentación se sirve por el Shopify.dev MCP.
- **Precaución:** según Pragmatic Engineer, la IA es útil para generar tests pero no para generar un sistema coherente de una sola vez.

---

## 4. Frameworks y herramientas líderes

| Herramienta | Para qué | Quién la usa (verificado) | Cuándo elegirla |
|---|---|---|---|
| **shadcn/ui** | Componentes copiados a tu repo + registro, CLI y MCP | Muy extendido; base Base UI, Radix o React Aria | Producto con Tailwind que quiere ser dueño del código y trabajar con agentes |
| **Base UI** | Primitivas headless; v1.0 el 6 feb 2026 (35 componentes) | Mantenido por MUI con contribuidores de Radix y Floating UI; base por defecto de shadcn | Proyecto nuevo headless; API parecida a Radix |
| **Radix Primitives / Themes** | Primitivas headless, `asChild` | WorkOS (dueño); casos de estudio de Linear, Vercel, Supabase, CodeSandbox | Base estable y madura, ya adoptada |
| **React Aria (Adobe)** | Hooks y componentes headless con la a11y e i18n más profundas | Adobe Spectrum | Requisitos fuertes de accesibilidad, i18n, fechas o RTL |
| **Ark UI / Zag.js / Chakra v3 / Panda** | Headless con statecharts y varios frameworks; estilos por recipes | Ecosistema Chakra | Varios frameworks (React, Vue, Solid) o preferencia por recipes |
| **Material UI** | Librería con estilos completa | Citada como opción para equipos pequeños | Quieres un look completo ya listo |
| **Tailwind v4** | Tokens como variables CSS vía `@theme` | Base de shadcn | Estilos atómicos con tokens nativos de CSS |
| **cva / tailwind-variants** | API de variantes tipada | Patrón de shadcn | Variantes y slots con Tailwind |
| **vanilla-extract / CSS Modules** | Estilos zero-runtime | Sanity migra a vanilla-extract | Salir de styled-components o Emotion |
| **DTCG 2025.10** | Formato estándar de tokens | Editores de Adobe, Google, Microsoft, Meta, Figma, Shopify | Siempre, como formato fuente |
| **Style Dictionary / Terrazzo / Tokens Studio** | Transformar tokens a CSS, iOS, Android, etc. / plugin de Figma con Git | Primer construye con Style Dictionary | Pipeline de tokens multiplataforma |
| **Storybook 10 + Vitest + addon-a11y** | Taller, doc, tests de componente y a11y, MCP | Shopify Polaris (Storybook por PR), Auth0 | Siempre en un sistema de componentes |
| **Chromatic** | Visual testing y UI Review en la nube (del equipo Storybook) | Lo citan Storybook y Pragmatic Engineer | Regresión visual en PR |
| **Changesets** | Semver y changelogs en monorepo | Primer React y Primer Primitives | Publicar varios paquetes en npm |
| **Figma Variables + Code Connect + MCP** | Diseño ↔ código ↔ agentes | Figma | Conectar la librería de Figma con el repo |

---

## 5. Flujos de trabajo de los mejores

**Diseño → código**
1. Diseño y desarrollo trabajan en paralelo con el "hot potato" (Mall), no con un handoff de una vía.
2. En Figma se usan variables y componentes de forma consistente. "Check designs" señala los valores sueltos antes del handoff.
3. Code Connect mapea cada componente de Figma a su import real, y el MCP de Figma lleva ese contexto al IDE (Boyer).
4. El código se implementa sobre primitivas headless y se revisa en un Storybook publicado por PR (Polaris, Auth0).
5. Atlassian migra el código heredado con codemods (`@hypermod/cli`, transforms `theme-to-design-tokens` y `css-to-design-tokens`) que *sugieren* tokens con revisión manual, usa `token('color.background.danger')` y fallback en CSS `var(--ds-surface-raised, #eee)`, y tiene un plugin de Figma para migrar estilos y previsualizar el modo oscuro: https://atlassian.design/foundations/tokens/migrate-to-tokens

**Pipeline de tokens (ejemplo Primer)**
- Los tokens viven en `src/tokens` en JSON5 con `$value`, `$type` y `$extensions` (formato W3C).
- `$extensions.org.primer.figma` lleva la colección, el modo y los scopes para sincronizar con Figma.
- Style Dictionary compila a `dist/css` en capas `base/` y `functional/`.
- Temas: light/dark más variantes de alto contraste, daltonismo, tritanopía y dimmed, construidas como *overrides*.
- `lint:tokens` valida los nombres y Changesets versiona los paquetes.
- https://github.com/primer/primitives
- Genérico (Kutschmann): validar → build → tests visuales y de a11y en Storybook → publicar con semver → notificar. Los primitivos se mantienen privados con un flag `public` en Style Dictionary.

**Release**
- Changeset por PR con reglas explícitas de patch, minor y major. Las deprecaciones son *minor* y las eliminaciones *major*.
- El bot verifica, el PR "Version Packages" publica en npm y crea el GitHub Release (Primer).
- GitHub ya usaba en 2018 builds alfa publicadas desde los PR.

**Gobernanza**
- Un núcleo central dueño de arquitectura, herramientas, proceso y componentes base, con contribución federada solo donde el beneficio supera el costo (Curtis).
- Canales: office hours, revisión semanal de API, rotación de soporte (GitHub), y critique quincenal más Slack interno (Atlassian).
- Cambio de plataforma a gran escala: **Shopify Polaris** pasó a Web Components unificados para todas las superficies. Se anunció el 21 may 2025 y quedó estable el 1 oct 2025 con la API 2025-10. Motivos: sin runtime de React en las extensiones, un solo set de componentes y aptitud para LLM.
  - https://shopify.dev/changelog/polaris-unified-and-for-the-web
  - https://shopify.dev/changelog/posts/polaris-unified-web-components-are-now-stable.md
  - El estado oficial de Polaris React no figura en esas páginas **(sin verificar)**.

---

## 6. Qué pude y qué no pude leer

**No pude leer:**
- **X/Twitter:** `x.com/shadcn` dio `robots_disallowed`, sin contenido.
- **LinkedIn:** el perfil de Brad Frost dio `robots_disallowed`.
- **Paywalls:** Pragmatic Engineer (ene 2026; solo la parte gratuita) y "Design tokens with confidence" de Lukas Oppermann (Medium solo para miembros; solo la introducción).
- **Atlassian "release phases":** la página llegó vacía, así que la política de deprecación de Atlassian queda sin verificar.
- **eightshapes.com/articles/team-models-for-scaling-a-design-system:** el dominio devolvió una página de streaming de fútbol en vietnamita. Parece comprometido o reasignado; no enlazarlo. Usé el substack de Nathan Curtis.
- **Página de tokens de Primer** (`DESIGN_TOKENS_GUIDE.md` en unpkg): mostró solo el listado del paquete.
- **Panda CSS slot recipes:** redirección no seguida.
- **El Resolver Module del DTCG:** solo vi el título.

**Leído pero con límites:**
- Las fechas de algunos posts de Dan Mall y Diana Mounter no aparecen en la página.
- El soporte nativo DTCG de Figma viene del recap de Schema 2025 (sin fecha del evento) y de un artículo de opinión en dev.to que pide reverificar.
- Que shadcn use cva y que exista un "Radix Themes" activo no se verificó en esta sesión.

**No investigado a fondo:** Colm Tuite, Pedro Duarte, Alex Reardon, Jan Toman, Louis Chenais, Michael Chan, Jenna Gorlick, talks de React Conf, React Summit y Clarity 2026, IBM Carbon, Material Design 3, y Park UI en detalle.
