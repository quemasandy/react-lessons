# Newsletters de Substack sobre sistemas de diseño (para un sistema de diseño en React)

Investigación hecha el 25 dic 2026. Solo lectura. Todo lo que sigue sale de páginas que sí abrí, salvo lo marcado "(sin verificar)".

## 1) Resumen

- **Los más útiles para React + IA hoy:** Nathan Curtis (genera código React, stories de Storybook y regresión visual a partir de specs de Figma) y TJ Pitre, "Slot Machine" (contratos de componentes, control determinista del drift, Figma Console MCP).
- **Tokens:** "Design Tokens Pills" (Francesco Improta) es el más especializado, pero la mayoría de sus posts son de pago. Design Systems Collective (#93) es gratis y concreto sobre nombres semánticos y contraste.
- **Gobernanza y docs:** Romina Kavcic ("The Design System Guide") recomienda documentación en markdown, un CLAUDE.md, registros de decisiones y automatizar la documentación con Figma, Claude Code, Mintlify y GitHub Actions. Murphy Trueman cubre gobernanza de lo que produce la IA y diseño de APIs de componentes.
- **Idea que se repite en casi todos:** con agentes, el sistema de diseño importa más, no menos. Lo que funciona son componentes y contratos verificables por máquina, no más reglas en prosa.
- **Descartados o fuera de Substack:** Brad Frost (su newsletter está en su propio sitio), Ben Callahan "The Question" (es un podcast), Jan Toman (sin posts desde 2021), Murphy Trueman (se mudó a Ghost en mar 2026). No encontré Substack de Jules Mahe ni de Marco Lopes.
- **Free tier:** casi todo lo citado se lee completo gratis. Las excepciones son Design Tokens Pills y Pragmatic Engineer.

## 2) Newsletters

### Nathan Curtis (EightShapes)
- **URL:** https://nathanacurtis.substack.com
- **Enfoque:** specs de componentes como contrato entre Figma y código, generación de código, accesibilidad.
- **Posts leídos (completos, gratis):**
  - "Generating Code from Figma via Specs" (24 sep 2026): https://nathanacurtis.substack.com/p/generating-code-from-specs
    - Genera una base React por componente: `scaffold.tsx`, `contract.ts` (props tipadas, enums, defaults), `styles.css` y `stories.tsx`, más `cssvars.css` y `modes.json`. Después, agentes o ingenieros la endurecen para producción.
    - Regresión visual con snapshots: compara el baseline de Figma contra cada story, en un "burndown" hasta que todo pase. Dice que pulir una librería de 30 componentes le tomó unos 60 min.
    - Su principio: "fit the code to the contract, not the catalog".
  - "Component and Part Roles as Composites of Behavior and Accessibility" (28 sep 2026): https://nathanacurtis.substack.com/p/component-and-part-roles-as-composites
    - Un "role" (p. ej. `togglebutton`) se declara una vez y genera el elemento nativo, el manejo de teclado y el ARIA (`<button aria-pressed>`).
    - Usa nombres de ARIA/HTML: un role inventado es peor que ninguno, porque el lector de pantalla lo ignora.
    - Aún no cubre dialogs, menus, tabs ni combobox.
- También vi "Design System Conventions in Figma" (14 sep 2026) en el feed, pero no lo abrí.

### Romina Kavcic, "The Design System Guide"
- **URL:** https://learn.thedesignsystem.guide (perfil https://substack.com/@romina, más de 18K suscriptores)
- **Enfoque:** estrategia de sistemas de diseño, IA y automatización.
- **Posts leídos (completos):**
  - "How I'd build a design system if I started over in 2026" (9 ene 2026): https://learn.thedesignsystem.guide/p/how-id-build-a-design-system-if-i
    - Equipos chicos: partir de shadcn/Radix/Tailwind en vez de construir desde cero. Organizaciones grandes: considerar Web Components para compartir entre frameworks.
    - Documentar la *intención* de cada token, no solo el valor. Poner un CLAUDE.md en la raíz con naming, patrones, estructura de tokens y decisiones; lo llama el paso de mayor impacto.
    - La gobernanza es curaduría: "Kill more patterns than you create". Automatizar lint, tipos y tests; la aprobación de variantes y los breaking changes siguen siendo humanos.
  - "How to Automate Design System Documentation" (17 oct 2025): https://learn.thedesignsystem.guide/p/how-to-automate-design-system-documentation
    - Stack: Figma MCP, Claude Code, Mintlify (`.mdx` desde Git) y GitHub Actions.
    - Cada página de docs lleva un comentario `<!-- figma-frame: FILE_ID/NODE_ID -->`. Una Action semanal detecta frames cambiados y abre un PR solo si hubo cambios.
    - Le falta el paso de conectar Figma MCP con Claude Code: el post remite a un video.

### TJ Pitre, "Slot Machine"
- **URL:** https://southleft.substack.com (fundador de Southleft, autor de Figma Console MCP)
- **Enfoque:** agentes y sistemas de diseño, contratos, drift, Storybook.
- **Posts leídos (completos):**
  - "Use AI to Need Less AI" (26 jul 2026): https://southleft.substack.com/p/use-ai-to-need-less-ai
    - Usar la IA para escribir specs una vez y herramientas deterministas para hacerlas cumplir ("computation over inference").
    - Según el post, la spec de tokens DTCG ya es estable (2025.10), con soporte de Style Dictionary, Terrazzo, Tokens Studio y Figma.
    - En su prueba de concepto DS Contracts (51 contratos de componentes, 282 tokens), un agente sin gobierno sacó 69/100 y el mismo modelo atado al contrato sacó 100/100. Son cifras del autor.
  - "The Design System Was Fine Until the Agents Moved In" (17 ago 2026): https://southleft.substack.com/p/the-design-system-was-fine-until
    - Los agentes no saben que existe tu sistema de diseño si no está en su contexto, y el drift llega "un atajo a la vez".
    - Figma Console MCP (open source) extrae tokens y componentes del código, arma un Storybook acorde al framework (React incluido) y verifica con Playwright en un navegador real.

### Design Systems Collective (Shane P Williams)
- **URL:** https://designsystemscollective.substack.com (newsletter semanal; hay más de 95 números)
- **Enfoque:** curaduría de artículos de la comunidad, con un tema por número.
- **Posts leídos (completos):**
  - "#93 Picking a token by its job, or by its number" (16 nov 2026): https://designsystemscollective.substack.com/p/picking-a-token-by-its-job-or-by
    - Los pasos numéricos engañan: en una paleta, el 600 daba 1.85:1 de contraste en amarillo y 10.83:1 en morado. Con nombres semánticos como `text/danger/default`, garantizar el contraste pasa a ser trabajo del sistema.
    - Un caso cita reconstruir los 9 tonos en OKLCH sobre una curva de luminosidad común. Otro modela la localización (formatos de fecha) como modos de tokens.
  - "#94 Does AI make design systems unnecessary?" (23 nov 2026): https://designsystemscollective.substack.com/p/does-ai-make-design-systems-unnecessary
    - "Un componente que la IA puede usar hace más que un párrafo explicando cuándo usarlo." Si lo que genera la IA sale inconsistente, revisa los componentes antes de escribir otra regla.
    - Los nombres son instrucciones para el modelo: `color.feedback.success` en vez de `color.green-button`.

### Design Tokens Pills (Francesco Improta)
- **URL:** https://designtokens.substack.com
- **Enfoque:** solo tokens (arquitectura, naming, escalas, ownership, excepciones). Publica casi cada semana en 2026.
- **Lectura parcial (paywall):**
  - "Six Signs Your Design Token System Is Broken" (22 oct 2026): https://designtokens.substack.com/p/six-signs-your-design-token-system. Solo se lee la señal 1: si un botón usa `var(--color-blue-600)`, tus tokens son hex con otro nombre; los componentes deben apuntar a tokens semánticos.
  - "A two-tiers architecture is possible?" (17 sep 2026): https://designtokens.substack.com/p/a-two-tiers-architecture-is-possible. Solo se lee la intro: plantea que primitivos más semánticos (sin capa de componente) a menudo bastan.
  - "6 Common Mistakes in Design Tokens Naming" (10 sep 2026): https://designtokens.substack.com/p/6-common-mistakes-in-design-tokens. Solo se lee el primer error: nombrar tokens por componente demasiado pronto.
- Del feed, sin abrir: un registro de excepciones con fecha de vencimiento ("Handle Token Exceptions"), ownership de tokens por capa y versionar los paquetes de tokens como si fueran APIs.

### Into Design Systems + AI (Sil Bormüller)
- **URL:** https://intodesignsystems.substack.com (más de 7K suscriptores; también organiza la AI Design Conference 2027, en línea, 10 y 11 de marzo)
- **Enfoque:** flujos de trabajo con IA para diseñadores: MCP, Claude Code, agentes.
- **Post leído (texto completo; el video de la charla es solo para quienes tienen entrada):**
  - "How to see, check and fix your Design System in one dashboard" (8 dic 2026): https://intodesignsystems.substack.com/p/how-to-build-a-design-system-dashboard
    - El dashboard CHIP (de Elleta McDaniel) revisa si Figma, markdown, Storybook y código siguen sincronizados.
    - "Make every number end in an action": cada métrica dispara un plan de arreglo, y nada se mergea sin aprobación humana.
    - Si pide lo mismo varias veces, eso se convierte en una regla que el gate hace cumplir.
- Ojo: varios posts recientes son promoción de su conferencia o temas no relacionados (p. ej. búsqueda de empleo).

### Murphy Trueman (Substack inactivo; ahora en Ghost)
- **URL:** https://murphytrueman.substack.com. Desde el 7 mar 2026 escribe en blog.murphytrueman.com, que no abrí.
- **Posts leídos (completos):**
  - "What I stole from API documentation" (11 feb 2026): https://murphytrueman.substack.com/p/what-i-stole-from-api-documentation
    - Un botón que lleva su propio estado de envío evita doble submit. Errores estructurados con `data-error-code`.
    - Deprecación con warning en desarrollo que nombra el reemplazo, y el componente viejo como wrapper delgado del nuevo, con meses de aviso.
    - Exponer `debounceMs` como prop. Las stories deben mostrar error y loading, no solo el caso feliz.
  - "Your design system might be AI-ready. Your organisation probably isn't." (5 mar 2026): https://murphytrueman.substack.com/p/your-design-system-might-be-ai-ready
    - Definir explícitamente qué es "suficiente para shippear" y quién aprueba lo que genera la IA. Componentes accesibles pueden combinarse en una experiencia inaccesible, así que alguien tiene que ser dueño del resultado compuesto.

### The Pragmatic Engineer (Gergely Orosz, con Michael Abernethy)
- **Post:** "Design systems for software engineers" (13 ene 2026): https://newsletter.pragmaticengineer.com/p/design-systems-for-software-engineers. **Pago:** solo se leen las secciones 1–3.
  - Sistemas simples tienen unos 15–20 componentes y los complejos 50–100. Nombres sin detalles de implementación ("RangeSlider", no "MinMaxStorageSlider").
  - Meter en los componentes lo transversal (analytics, loading, render asíncrono). Probar en capas: unit tests, Storybook y Chromatic en cada PR.

## 3) Qué no pude leer / no verificado

- **Paywall:** Design Tokens Pills (los tres posts que abrí cortan tras la intro) y Pragmatic Engineer (desde la sección 4).
- **Fallidos:** https://designtokens.substack.com/p/who-is-responsible-for-design-tokens (error del sitio). Las portadas de Substack no listan posts porque se cargan con JavaScript; usé los feeds `/feed` en su lugar. Descargar con curl estaba bloqueado por la red de esta sesión.
- **No son Substack o no aplican:**
  - Brad Frost: su newsletter está en bradfrost.com/newsletter; tiene perfil en Substack, pero no lo abrí.
  - Ben Callahan "The Question": es un podcast.
  - Jan Toman ("Constantly Changing", https://honzatmn.substack.com): último post de 2021.
  - Dan Mall Teaches: posts de 2024 sobre negocio, no sobre sistemas de diseño.
  - Design System Diaries: según su página "about", el contenido vive en designsystemdiaries.com (sin verificar).
- **No encontrados:** Substack de Jules Mahe y de Marco Lopes.
- **Sin revisar a fondo:** Design System Tips (la portada no muestra posts), Clip Content (temas de sistemas de diseño, pero sin fechas visibles; parece antiguo, sin verificar) y Design System Cookbooks (solo vi el post de bienvenida de 2023).
