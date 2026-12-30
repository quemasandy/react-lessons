Andy, revisé la transcripción completa del video, las cuatro capturas y encontré la publicación original de Lauren Tan (@poteto) con las técnicas que presenta, incluyendo las que no se alcanzan a leer en las imágenes. nitter

La filosofía central es convertir el criterio del agente en mecanismos de verificación automáticos, deterministas y reproducibles, reduciendo la dependencia de la revisión humana.

Estas son las siete categorías originales, más las técnicas complementarias que explican durante el video.

1. Codebase Shape — Diseño del código
   Objetivo: hacer que para el agente sea más fácil hacer lo correcto que equivocarse.

- Type Systems: sistemas de tipos que restringen los valores y operaciones permitidas.
- Making Illegal States Unrepresentable: diseñar tipos que impidan representar estados inválidos.
- Refinement Types: tipos que incorporan restricciones adicionales, como números positivos.
- Refactoring: mejorar la estructura interna del código sin cambiar su comportamiento.
- Deep Modules: encapsular mucha funcionalidad detrás de interfaces simples.
- Clear Module Boundaries: establecer límites claros entre las responsabilidades de los módulos.
- Codemods: automatizar transformaciones estructurales del código en todo el repositorio.
- AST Transformations: modificar el árbol sintáctico del código en lugar de reemplazar texto.
- Dead Code Removal: eliminar código muerto para evitar que los agentes lo reutilicen.
- Legacy API Removal: eliminar interfaces obsoletas para evitar que los agentes copien patrones antiguos.

2. Static Analysis — Análisis estático
   Objetivo: detectar errores antes de ejecutar el código.

- Type Checking: comprobar la compatibilidad entre los tipos de datos.
- Compilers: utilizar el compilador para detectar construcciones inválidas.
- Linting: detectar automáticamente errores y malas prácticas de programación.
- Custom Lint Rules: crear reglas personalizadas para imponer estándares del proyecto.
- Formatters: aplicar automáticamente un formato de código consistente.
- Architecture Checks: verificar que el código respete la arquitectura definida.
- Import Boundary Checks: impedir importaciones que violen los límites entre módulos.
- Dependency Rules: controlar qué componentes pueden depender de otros.
- Dead Code Detection: identificar código que nunca se utiliza.
- Unused Export Detection: detectar funciones, clases y variables exportadas sin consumidores.

3. Testing — Pruebas de software
   Objetivo: comprobar que el código realmente funciona.

- Unit Testing: probar funciones o componentes de manera aislada.
- Integration Testing: comprobar que diferentes componentes funcionen correctamente juntos.
- End-to-End Testing: probar un flujo completo desde la perspectiva del usuario.
- Snapshot Testing: comparar el resultado actual con una captura previamente aprobada.
- Expect Testing: comprobar que una operación produzca el resultado esperado.
- Golden Testing: comparar resultados con una referencia conocida y validada.
- Property-Based Testing: generar numerosos casos para comprobar propiedades que deben cumplirse siempre.
- Fuzz Testing: introducir datos inesperados o aleatorios para descubrir errores.
- Model-Based Testing: comparar el comportamiento del sistema con un modelo de referencia.
- Differential Testing: comparar dos implementaciones para detectar diferencias inesperadas.
- Contract Testing: verificar que los servicios respeten sus acuerdos de comunicación.
- Mutation Testing: introducir errores deliberadamente para comprobar si las pruebas los detectan.
  Importante: en el video recomiendan dar mayor protagonismo a las pruebas de integración y de extremo a extremo, y menor protagonismo a las unitarias.

4. Formal Methods — Métodos formales
   Objetivo: demostrar matemáticamente que determinadas propiedades del software se cumplen.

Esta es la categoría que faltaba en tus capturas y que recuperé de la publicación original. nitter

- Formal Verification: demostrar matemáticamente que el sistema satisface una especificación.
- Model Checking: explorar sistemáticamente los estados posibles de un modelo para encontrar errores.
- TLA+: lenguaje para especificar y verificar sistemas concurrentes y distribuidos.
- SMT Solvers: solucionadores que comprueban si un conjunto de restricciones lógicas puede satisfacerse.
- Z3: herramienta que resuelve restricciones lógicas y permite comprobar propiedades.
- Design by Contract: definir precondiciones, postcondiciones e invariantes que el código debe respetar.

5. Runtime — Verificación durante la ejecución
   Objetivo: comprobar qué sucede realmente cuando el software está funcionando.

- Runtime Verification: comprobar propiedades del sistema mientras se ejecuta.
- Assertions: comprobar explícitamente que una condición sea verdadera durante la ejecución.
- Invariants: establecer condiciones que siempre deben mantenerse verdaderas.
- Deterministic Simulation Testing: simular escenarios complejos de manera controlada y reproducible.
- Record and Replay: grabar una ejecución para reproducir posteriormente sus errores.
- Observability: comprender el comportamiento interno del sistema mediante sus señales externas.
- Tracing: rastrear el recorrido de una operación entre diferentes componentes.
- Feature Flags: activar o desactivar funcionalidades sin realizar un nuevo despliegue.
- Canary Releases: desplegar una versión a pocos usuarios antes de extenderla al resto.

6. Feedback Loop — Ciclo de retroalimentación
   Objetivo: permitir que el agente detecte sus propios errores, los corrija y vuelva a verificar.

- Continuous Integration (CI): ejecutar verificaciones automáticas con cada cambio de código.
- CI Gates: bloquear la integración de código que incumpla los controles de calidad.
- Hermetic Builds: construir el software utilizando únicamente dependencias declaradas y controladas.
- Reproducible Builds: obtener resultados idénticos al construir el software bajo las mismas condiciones.
- Sandboxed Environments: ejecutar agentes y código dentro de entornos aislados.
- Fast Test Loops: reducir el tiempo entre escribir código y conocer sus errores.
- Evals: evaluar sistemáticamente el desempeño de los agentes.
- Self-Verification: permitir que el agente compruebe automáticamente su propio trabajo.
- Iterative Correction: repetir automáticamente el ciclo de implementación, verificación y corrección.

7. Agent Judgment — Criterio del agente
   Objetivo: orientar al agente en decisiones que requieren interpretación y razonamiento.

- Rules: definir reglas de comportamiento que el agente debe seguir.
- Skills: proporcionar procedimientos reutilizables para ejecutar tareas específicas.
- Prompts: proporcionar instrucciones, objetivos, contexto y restricciones.
- AGENTS.md: documentar instrucciones y convenciones específicas del repositorio.
- Code Review: revisar el código para identificar problemas de diseño, lógica y calidad.
- Human Review: utilizar el criterio humano para decisiones que necesitan supervisión.
  La recomendación de Lauren es utilizar estos mecanismos principalmente cuando las herramientas anteriores no puedan tomar la decisión.

8. Verification at Scale — Verificación a escala
   Minuto 32:24 del video

Objetivo: comprobar grandes cantidades de código y escenarios sin aumentar proporcionalmente el trabajo humano.

- Agent Fuzzing: utilizar agentes que exploren la aplicación buscando errores.
- Computer Use: permitir que el agente interactúe directamente con la interfaz gráfica.
- UI Property-Based Testing: verificar propiedades de la interfaz mediante interacciones generadas automáticamente.
- Random Input Generation: generar miles o millones de entradas diferentes para descubrir errores.
- Random UI Interactions: ejecutar clics e interacciones aleatorias sobre la aplicación.
- Random Character Input: introducir caracteres inesperados en los campos de texto.
- Keyboard Shortcut Testing: probar automáticamente los diferentes atajos de teclado.
- Edge Case Testing: explorar situaciones extremas y combinaciones poco frecuentes.
- Crash Detection: detectar operaciones que provocan el cierre inesperado de la aplicación.
- Infinite Loop Detection: comprobar si determinadas entradas provocan ejecuciones interminables.
- Production Build Testing: probar exactamente la versión que se entregará a los usuarios.
- Automated Release Gates: impedir el lanzamiento hasta superar las pruebas requeridas.
- Agent Orchestration: coordinar múltiples agentes para ejecutar tareas de verificación.
  Herramienta destacada en el video
  Bombadil: biblioteca que automatiza pruebas de interfaces basadas en propiedades mediante interacciones aleatorias.

La destacan porque puede explorar muchos más escenarios que una persona o un agente interactuando manualmente con la aplicación. 9. Agent Evaluation — Evaluación de los propios agentes
Minuto 39:25 del video

Objetivo: comprobar si las instrucciones que damos a los agentes realmente mejoran su desempeño.

- LLM as a Judge: utilizar otro modelo de inteligencia artificial como evaluador.
- Agent-to-Agent Review: hacer que un agente revise el trabajo realizado por otro.
- Transcript Evaluation: analizar el historial de acciones y decisiones del agente.
- Output Evaluation: evaluar directamente el resultado producido por el agente.
- Rubric-Based Evaluation: calificar el resultado mediante criterios previamente definidos.
- Skill Evaluation: comprobar si una habilidad mejora o perjudica el desempeño del agente.
- Rule Evaluation: verificar si una regla produce una mejora medible.
- AGENTS.md Evaluation: comprobar si las instrucciones del repositorio realmente ayudan.
- Continuous Evaluation: repetir las evaluaciones periódicamente para detectar cambios de calidad.
- Model-Specific Evaluation: volver a evaluar las instrucciones cuando cambia el modelo de IA.
- Token Efficiency: medir si el beneficio de una instrucción justifica su consumo de tokens.
- Deterministic Scripts: convertir instrucciones repetitivas en programas ejecutables y predecibles.

10. Metrics-Based Verification — Verificación mediante métricas
    Minuto 34:50 del video

Objetivo: comprobar objetivamente que el agente consiguió el resultado solicitado.

- Measurable Goals: establecer objetivos cuantificables que permitan determinar el éxito.
- Baseline Measurement: medir el estado inicial antes de realizar modificaciones.
- Before-and-After Comparison: comparar las métricas anteriores y posteriores al cambio.
- Performance Benchmarking: medir el rendimiento del software bajo condiciones comparables.
- Latency Measurement: comprobar cuánto tarda una operación en completarse.
- Input/Output Validation: verificar que las entradas produzcan las salidas esperadas.
- State Validation: comprobar que el sistema alcance el estado esperado.
  El ejemplo del video consiste en pedirle al agente que reduzca la latencia de una base de datos de 100 a 10 milisegundos.

El agente debe demostrarlo mediante mediciones. 11. Automated Observability — Observabilidad automatizada
Minuto 47:39 del video

Objetivo: detectar problemas en producción y alimentar automáticamente el proceso de corrección.

- Log Analysis: analizar registros de ejecución para identificar problemas.
- Crash Monitoring: supervisar la frecuencia de fallos de la aplicación.
- Anomaly Detection: detectar comportamientos inesperados del sistema.
- Automated Alerts: generar alertas cuando se cumplen determinadas condiciones.
- Automated Investigation: activar agentes que investiguen automáticamente los incidentes.
- Issue Reproduction: reproducir el error antes de intentar solucionarlo.
- Automated Debugging: utilizar agentes para diagnosticar las causas de los errores.
- Automated Bug Fixing: generar correcciones automáticas para errores identificados.
- Automated Dashboards: generar paneles de seguimiento del comportamiento del sistema.
- Event-Driven Triggers: activar agentes automáticamente cuando ocurre un evento.
- Webhooks: enviar notificaciones entre sistemas para iniciar procesos automatizados.
- Scheduled Routines: ejecutar comprobaciones automáticas a intervalos establecidos.

12. Programming Languages as Agent Harnesses
    Minuto 1:27:51 del video

Objetivo: utilizar el propio lenguaje de programación para limitar los errores que puede cometer el agente.

- Language Constraints: aprovechar las restricciones del lenguaje para impedir operaciones incorrectas.
- Domain-Specific Languages: crear lenguajes especializados que limiten las operaciones disponibles.
- Agent Harness: construir un entorno que controle las herramientas y acciones disponibles para el agente.
  La pirámide de Poteto V2
  Esta es, para mí, la enseñanza más importante de todo el video.

Cuanto más puedas trasladar las decisiones hacia mecanismos deterministas, menos dependerás del razonamiento de los agentes, del consumo de tokens y de la revisión humana.

La prioridad conceptual sería la siguiente.
Prioridad Mecanismo Dependencia del criterio subjetivo
1 Diseño del código Muy baja
2 Análisis estático Muy baja
3 Métodos formales Muy baja
4 Pruebas automatizadas Baja
5 Verificación en ejecución Baja
6 Integración continua Baja
7 Reglas e instrucciones Alta
8 Evaluación mediante IA Alta
9 Revisión humana Muy alta
Esta tabla es mi síntesis de su filosofía, no una reproducción literal de la pirámide.
Las 15 técnicas que yo priorizaría para ti
Considerando que trabajas con TypeScript, Node.js, NestJS, React, AWS y agentes de programación, comenzaría por estas.

Las herramientas de esta última tabla son recomendaciones mías y no necesariamente aparecen en el video.

# Técnica Herramienta recomendada

1 Strict Type Checking TypeScript Strict
2 Illegal States Unrepresentable TypeScript Discriminated Unions
3 Runtime Validation Zod
4 Custom Lint Rules ESLint
5 Architecture Checks dependency-cruiser
6 Dead Code Detection Knip
7 Integration Testing Vitest + Testcontainers
8 End-to-End Testing Playwright
9 Property-Based Testing fast-check
10 Mutation Testing StrykerJS
11 Contract Testing Pact
12 UI Fuzzing Bombadil
13 CI Gates GitHub Actions
14 Observability OpenTelemetry + Datadog
15 Agent Evaluation Promptfoo
La idea que quiero que te lleves como ingeniero de software es que cada vez que un agente cometa un error, te preguntes si puedes construir un mecanismo que impida que cualquier agente vuelva a cometerlo.

Ese mecanismo se convierte en una mejora permanente de tu sistema de ingeniería de software.

Las 15 técnicas que yo priorizaría para ti
Considerando que trabajas con TypeScript, Node.js, NestJS, React, AWS y agentes de programación, comenzaría por estas.

Las herramientas de esta última tabla son recomendaciones mías y no necesariamente aparecen en el video.

# Técnica Herramienta recomendada

1 Strict Type Checking TypeScript Strict
2 Illegal States Unrepresentable TypeScript Discriminated Unions
3 Runtime Validation Zod
4 Custom Lint Rules ESLint
5 Architecture Checks dependency-cruiser
6 Dead Code Detection Knip
7 Integration Testing Vitest + Testcontainers
8 End-to-End Testing Playwright
9 Property-Based Testing fast-check
10 Mutation Testing StrykerJS
11 Contract Testing Pact
12 UI Fuzzing Bombadil
13 CI Gates GitHub Actions
14 Observability OpenTelemetry + Datadog
15 Agent Evaluation Promptfoo
La idea que quiero que te lleves como ingeniero de software es que cada vez que un agente cometa un error, te preguntes si puedes construir un mecanismo que impida que cualquier agente vuelva a cometerlo.

Ese mecanismo se convierte en una mejora permanente de tu sistema de ingeniería de software.

estas de acuerdo con esta lista si quiero el top 15 quiero el top 15 de cosas que puedo aprender para que cada cada vez que un agente cometa un error, pueda construir un mecanismo que impida que cualquier agente vuelva a cometerlo.

y tambien poder verificar el codigo antes de mergear o llevarlo a prod shift left

dame el listado ordenado de mayor impacto a menor para poder estudiar las cosas que van a tener mayor impacto o ganancia primero
Procesó durante 42s
Andy, estoy de acuerdo con buena parte de la lista anterior, pero cambiaría considerablemente el orden y sustituiría algunas técnicas teniendo en cuenta tu objetivo.

Tú quieres aprender a construir sistemas de ingeniería de software que permitan delegar cada vez más trabajo a los agentes, manteniendo el control sobre la calidad del resultado.

Para eso, priorizaría cuatro criterios.

- Prevención: cuántos errores puedes impedir desde el diseño.
- Detección temprana: qué tan pronto puedes descubrir un error.
- Automatización: cuánto trabajo de revisión humana puedes eliminar.
- Rentabilidad: cuánto beneficio obtienes por el esfuerzo de implementación y mantenimiento.
  Esto encaja directamente con Shift Left, una estrategia que consiste en trasladar las verificaciones de calidad hacia las primeras etapas del desarrollo.
  Top 15 de técnicas que estudiaría
  El orden es mi recomendación para tu perfil de desarrollador TypeScript, Node.js, React, NestJS y AWS.
  Nivel 1. Impacto muy alto — Aprende esto primero

1. Regression Testing — Pruebas de regresión
   Convertir cada error descubierto en una prueba automática permanente que detecte si vuelve a aparecer.

Herramientas: Vitest, Jest. 2. CI Quality Gates — Controles obligatorios de calidad
Bloquear automáticamente la integración de cualquier cambio que incumpla las verificaciones establecidas. GitHub Docs

Herramientas: GitHub Actions, Jenkins, Branch Protection. 3. Custom Lint Rules — Reglas personalizadas de análisis estático
Convertir las malas prácticas recurrentes de los agentes en reglas que detecten automáticamente esos patrones.

Herramientas: ESLint, typescript-eslint, AST. 4. Type-Driven Development — Desarrollo guiado por tipos
Diseñar el código para que el compilador impida representar estados inválidos y detecte casos sin manejar.

Herramientas: TypeScript Strict, Discriminated Unions, never, Branded Types. 5. Integration Testing — Pruebas de integración
Validar que los componentes funcionen juntos utilizando dependencias reales y entornos aislados.

Herramientas: Vitest, Testcontainers, Supertest.
Nivel 2. Impacto alto — Construye sobre los fundamentos 6. Executable Specifications — Especificaciones ejecutables
Transformar requisitos y criterios de aceptación en comprobaciones automáticas antes de implementar una funcionalidad.

Herramientas: Vitest, Cucumber, Gherkin. 7. Runtime Validation — Validación durante la ejecución
Impedir que datos externos inválidos ingresen al sistema y produzcan comportamientos inesperados.

Herramientas: Zod, JSON Schema, Ajv. 8. Architecture Fitness Functions — Verificación automática de arquitectura
Comprobar que cada cambio respete los límites entre módulos, capas y dependencias del sistema.

Herramientas: dependency-cruiser, ArchUnitTS, ESLint. 9. Invariants and Constraints — Invariantes y restricciones
Imponer reglas de negocio que deban cumplirse incluso cuando el agente implemente incorrectamente una operación.

Herramientas: PostgreSQL Constraints, DynamoDB Conditional Writes, Assertions. 10. Property-Based Testing — Pruebas basadas en propiedades
Generar automáticamente numerosos escenarios para comprobar que una regla se mantenga verdadera. fast-check

Herramientas: fast-check.
Nivel 3. Impacto estratégico — Verificación avanzada 11. End-to-End Testing — Pruebas de extremo a extremo
Comprobar que los flujos completos funcionen desde la perspectiva del usuario.

Herramientas: Playwright, Cypress. 12. Mutation Testing — Pruebas de mutación
Introducir errores deliberadamente para verificar si las pruebas creadas por los agentes realmente los detectan. Stryker Mutator

Herramientas: StrykerJS. 13. Contract Testing — Pruebas de contratos
Detectar cambios incompatibles en la comunicación entre servicios antes de desplegarlos.

Herramientas: Pact, OpenAPI, Schemathesis. 14. Static Application Security Testing — Análisis estático de seguridad
Detectar automáticamente patrones inseguros y vulnerabilidades potenciales antes de integrar código.

Herramientas: CodeQL, Semgrep, SonarQube. 15. Ephemeral Environments — Entornos temporales
Crear un entorno aislado por cada propuesta de cambio para probar la aplicación antes de integrarla.

Herramientas: Docker, AWS CDK, GitHub Actions.
¿Cómo aplicarías esto en el mundo real?
Imagina que tienes diez agentes desarrollando simultáneamente una aplicación.

Uno de ellos comete un error. Tu trabajo consiste en identificar qué mecanismo de ingeniería puede evitar que ese error vuelva a llegar a producción.
Error cometido por el agente Mecanismo permanente
Introduce un error que ya habías corregido Regression Testing
Intenta integrar código defectuoso CI Quality Gates
Utiliza any indiscriminadamente Custom Lint Rules
Crea estados de negocio inválidos Type-Driven Development
Rompe la conexión con la base de datos Integration Testing
Interpreta incorrectamente un requisito Executable Specifications
Acepta datos inválidos Runtime Validation
Viola la arquitectura hexagonal Architecture Fitness Functions
Genera registros duplicados Invariants and Constraints
Olvida contemplar casos extremos Property-Based Testing
Rompe el proceso de registro de usuarios End-to-End Testing
Escribe pruebas que siempre pasan Mutation Testing
Rompe consumidores de una API Contract Testing
Introduce código potencialmente inseguro SAST
Funciona localmente, pero falla desplegado Ephemeral Environments
Cómo construiría tu sistema de verificación Shift Left
El objetivo es detectar cada error en la etapa más temprana y económica posible.
Agente escribe códigoVerificación localTipos, lint y arquitecturaPruebas rápidas y regresiónSolicitud de integraciónIntegración, seguridad ycontratosPropiedades y mutacionesEntorno temporalPruebas de extremo aextremo¿Supera los controles?Integración autorizadaAgente recibe los erroresValidación previa aldespliegueProducciónSíNo
Las verificaciones más costosas, como las pruebas de mutación, pueden ejecutarse selectivamente sobre los módulos modificados o periódicamente.

Además, establecería una regla fundamental para trabajar con agentes.

El agente que implementa una funcionalidad no debería poder eliminar o debilitar libremente los mecanismos que verifican su trabajo.

Puedes proteger las configuraciones de integración continua, las pruebas críticas y las reglas de arquitectura mediante CODEOWNERS y revisiones obligatorias. GitHub Docs
Mi ruta de aprendizaje recomendada para ti
Considerando que puedes dedicar una hora diaria, organizaría tu estudio inicial de esta manera.
Semana Tema Resultado práctico
1 Regression Testing Cada error corregido deja una prueba
2 CI Quality Gates Código defectuoso bloqueado automáticamente
3 ESLint y AST Tus propias reglas de programación
4 Type-Driven Development Estados inválidos restringidos
5 Integration Testing Pruebas con bases de datos reales
6 Executable Specifications y Zod Requisitos y entradas verificables
7 Architecture Fitness Functions Arquitectura protegida automáticamente
8 Invariantes y restricciones Reglas de negocio protegidas
9 Property-Based Testing Generación automática de escenarios
10 Playwright Flujos de usuario verificados
11 Mutation Testing y contratos Calidad de pruebas e interfaces
12 Seguridad y entornos temporales Verificación previa a producción
Dejaría para una segunda etapa la evaluación de agentes, la observabilidad avanzada, Bombadil, la simulación determinista y los métodos formales. Siguen siendo valiosos, pero tienen menor prioridad para tu objetivo inmediato.

Si solamente pudieras estudiar cinco cosas, estudiaría las primeras cinco de este listado.

Y adoptaría esta filosofía de trabajo permanente.
Cada error cometido por un agente representa una oportunidad para mejorar el sistema de ingeniería. Corrige el error, identifica su causa y construye un mecanismo automático que evite su recurrencia o lo detecte antes de integrarlo.

Ningún conjunto de herramientas garantiza que el software esté libre de errores. Sin embargo, este enfoque permite que el conocimiento adquirido de cada fallo quede incorporado al repositorio y beneficie a todos los agentes y desarrolladores futuros.
