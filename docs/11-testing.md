# 11 · Probar contratos observables

Una prueba define una condición inicial, una interacción y una observación que importaría a una persona. El nivel adecuado es el más barato que todavía puede detectar la regresión. Una fórmula de descuento se prueba directamente. La recuperación del foco o una redirección tras recarga necesita un navegador real.

## Tres niveles

| Nivel | Caso | Qué detecta |
| --- | --- | --- |
| Vitest puro | [`features/cart/pricing.unit.test.ts`](../web/src/features/cart/pricing.unit.test.ts) | Stock compartido, precio por peso, borrado de variantes y redondeo |
| Componente y hook | [`features/learning/examples.unit.test.tsx`](../web/src/features/learning/examples.unit.test.tsx) | Límites de cantidad, instantáneas, proveedor y persistencia |
| Contrato HTTP | [`mocks/store.integration.test.ts`](../web/src/mocks/store.integration.test.ts) | Login, permisos simulados, rechazo sin escritura y snapshot histórico |
| Formulario e integración | [`features/checkout/checkout.integration.test.tsx`](../web/src/features/checkout/checkout.integration.test.tsx) | Reintento tras 503, errores por campo y estado al volver |
| Playwright | [store.spec.ts](../web/e2e/store.spec.ts) | Navegación móvil, compra, identidad, administración y laboratorio |

MSW intercepta la frontera HTTP. El servidor de pruebas reutiliza los handlers del navegador. Un escenario puede anteponer una respuesta con `{ once: true }`. El siguiente intento usa el comportamiento normal. Cada caso de checkout construye su propio cliente y un historial de memoria. [`test/setup.ts`](../web/src/test/setup.ts) limpia componentes, stores, almacenamiento y overrides. jsdom carece de desplazamiento visual, así que se sustituye `scrollTo` en esa capa.

## Cómo investigar un fallo

Desde `web/` ejecuta `npm run test:integration`. Para aislar una prueba usa `npx vitest run -t 'visible retry'`. En Playwright usa `npm run test:e2e -- --grep 'customer buys'`. Los fallos conservan traza y captura. Abre el archivo con `npx playwright show-trace ruta/al/trace.zip`. Comprueba primero la petición, luego el estado accesible y finalmente el DOM.

En el entorno macOS restringido de desarrollo, Chromium requirió un proceso aislado por escenario. Con Chromium instalado y un build reciente se usó `PW_SINGLE_PROCESS=1 E2E_PREVIEW=1 npm run test:e2e -- --fully-parallel --workers=8` para los ocho escenarios. Fuera de ese entorno usa los comandos ordinarios del README.

Evita dormir un número fijo de milisegundos, espiar cada setter o afirmar que un componente se invocó exactamente una vez. Espera por un resultado visible con `findByRole` o una aserción reintentable. Cubre teclado, foco y tamaños de pantalla manualmente además de usar pruebas automáticas.

**Entrevista.** ¿Qué dejarías sin simular para investigar una regresión de caché? Conserva Query y el cliente HTTP reales en la prueba. **Ejercicio.** Haz fallar el segundo envío de un formulario y demuestra que el contenido anterior se conserva antes del tercer intento. Consulta [Testing Library](https://testing-library.com/docs/react-testing-library/intro/) y [Playwright](https://playwright.dev/docs/intro).
