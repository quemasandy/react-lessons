# 00 · Aprender con un pedido

Si vienes de NestJS, la frontera HTTP ya te resultará familiar. El cambio de perspectiva está antes de esa frontera. La interfaz se calcula muchas veces a partir de instantáneas. Una acción del usuario ocurre una vez, aunque React necesite evaluar varias versiones de la pantalla. Esta distinción permite explicar errores que un diagrama de capas no muestra.

## Diez archivos en orden

| Paso | Lectura | Predicción antes de abrir el archivo |
| --- | --- | --- |
| 1 | [`main.tsx`](../web/src/main.tsx) | ¿Qué pasaría con la primera petición si se iniciara el worker tarde? |
| 2 | [`App.tsx`](../web/src/App.tsx) | ¿Quién recibe la misma instancia de la caché? |
| 3 | [`features/home/Home.tsx`](../web/src/features/home/Home.tsx) | ¿Qué componente necesita saber el índice del paisaje? |
| 4 | [`features/catalog/CoffeeCard.tsx`](../web/src/features/catalog/CoffeeCard.tsx) | ¿Qué permanece estable al cambiar el orden de la lista? |
| 5 | [`features/product/Details.tsx`](../web/src/features/product/Details.tsx) | ¿Cómo se reinicia una selección al cambiar de lote? |
| 6 | [`features/cart/pricing.ts`](../web/src/features/cart/pricing.ts) | ¿Cuántos estados se pueden calcular sin hooks? |
| 7 | [`features/cart/store.ts`](../web/src/features/cart/store.ts) | ¿Qué debe sobrevivir a una recarga? |
| 8 | [`routes/router.ts`](../web/src/routes/router.ts) | ¿Qué se valida antes de mostrar una página? |
| 9 | [`lib/api.ts`](../web/src/lib/api.ts) | ¿Qué parámetros cambian el resultado remoto? |
| 10 | [`features/checkout/CheckoutPage.tsx`](../web/src/features/checkout/CheckoutPage.tsx) | ¿Qué debe esperar al éxito de la mutación? |

## Recorrido progresivo

- **Primera vuelta**. [Pensar en React](01-thinking-in-react.md), [componentes](02-components-and-props.md), [renderizado](03-rendering-and-state.md) y [hooks](04-react-hooks.md). Usa las primeras cuatro lecciones de `/learning`. Avanza cuando puedas predecir el resultado de tres actualizaciones.
- **Segunda vuelta**. [Propiedad del estado](05-state-management.md), [rutas](06-routing.md), [caché](07-server-state.md) y [formularios](08-forms-and-validation.md). Sigue una compra con Network abierto.
- **Tercera vuelta**. [Patrones](09-react-patterns.md), [rendimiento](10-performance-and-compiler.md), [pruebas](11-testing.md) y [arquitectura](12-architecture.md). Investiga una regresión, mídela y crea una prueba antes de corregirla.
- **Preparación técnica**. [Entrevistas](13-react-interview-questions.md), [criterios modernos](14-modern-react-best-practices.md), [índice de código](15-react-concept-index.md), [decisiones](16-architecture-decisions.md) y [ejercicios](17-learning-exercises.md).

## Cuándo cambiar el recorrido

Usa el orden anterior para adquirir un modelo mental. Ante un fallo concreto empieza por la prueba que lo reproduce y usa el índice para seguir el dato. Evita memorizar una API sin identificar su consumidor, su duración y qué invalida su resultado.

**Entrevista.** ¿Por qué funciona la misma página si se entra por un enlace o por una recarga? Describe URL, loader, worker y caché. **Ejercicio.** Dibuja de memoria el camino de una bolsa desde la ficha hasta la confirmación. Compáralo con el diagrama del capítulo 05.
