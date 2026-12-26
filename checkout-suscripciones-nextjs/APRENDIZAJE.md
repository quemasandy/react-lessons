# Notas de aprendizaje

Lo que muestra cada etapa del proyecto y dónde mirarlo en el código.

## Etapa 1: proyecto base y página de planes

- **Una carpeta en `app/` se vuelve ruta.** `src/app/planes/page.tsx` es la
  ruta `/planes`. Los demás archivos de la carpeta (`TarjetaPlan.tsx`,
  `planes.module.css`) no crean rutas: solo `page.tsx` lo hace.
- **Layout vs page.** `src/app/layout.tsx` envuelve todas las páginas y se
  queda montado al navegar; cada `page.tsx` es lo que cambia.
- **Componentes de servidor por defecto.** `src/app/planes/page.tsx` lee los
  planes de `src/data/planes.ts` directamente, sin `useEffect` ni `fetch`.
  Ningún archivo de esta etapa tiene `"use client"`, así que no se envía
  JavaScript de componentes al navegador.
- **`<Link>` en vez de `<a>`.** `src/app/page.tsx` enlaza a `/planes` con
  `next/link`: la navegación es del lado del cliente y precarga la ruta.
- **Dinero en centavos.** `precioMensualCentavos` en `src/data/planes.ts`, y
  `Intl.NumberFormat` para mostrarlo.

## Etapa 2: checkout con formulario validado y pago de prueba

Flujo: `/planes` → `/checkout/pro` (nombre y correo) → `/pago-simulado/<sesión>`
(tarjeta de prueba) → `/checkout/exito?sesion=<sesión>`.

- **Segmentos dinámicos.** `src/app/checkout/[planId]/page.tsx`: la carpeta
  `[planId]` captura `/checkout/basico`, `/checkout/pro`, etc. `params` es una
  promesa que se espera con `await`. `generateStaticParams` genera esas tres
  páginas en el build.
- **Server Actions.** `src/app/checkout/acciones.ts` tiene `"use server"`: es
  código de servidor que el formulario llama directamente, sin escribir una API.
  Valida, guarda y termina con `redirect()` hacia la página de pago.
- **Formularios con `useActionState`.**
  `src/app/checkout/[planId]/FormularioCheckout.tsx` es un componente de
  cliente: muestra los errores que devuelve la acción, conserva lo escrito con
  `defaultValue` y desactiva el botón mientras `pendiente` es verdadero.
  El formulario funciona incluso antes de que cargue el JavaScript.
- **Validación con Zod en el servidor.** `src/lib/validaciones.ts`: un esquema
  da la validación y el tipo de TypeScript a la vez (`z.infer`). La validación
  del navegador ayuda, pero la que cuenta es la del servidor.
- **`.bind` en una Server Action.**
  `src/app/pago-simulado/[sesionId]/FormularioTarjeta.tsx` fija el id de la
  sesión como primer argumento de la acción.
- **`<Suspense>` para datos de la petición.** Con Cache Components, lo que lee
  `params` desconocidos, `searchParams` o la base de datos va dentro de
  `<Suspense>` (`src/app/checkout/exito/page.tsx`). El resto de la página se
  sirve como HTML estático al instante.
- **`router.refresh()`.** `src/app/checkout/exito/RefrescoAutomatico.tsx`
  vuelve a pedir los componentes de servidor mientras el pago está pendiente.
- **El proveedor detrás de una interfaz.** `src/lib/pagos/proveedor.ts` define
  lo que la app necesita de una pasarela; `simulado.ts` la implementa sin
  cobrar nada. Tarjetas de prueba: 4242 4242 4242 4242 aprueba y
  4000 0000 0000 0002 rechaza.
- **La "base de datos".** `src/lib/db.ts` guarda todo en `.data/db.json`
  (ignorado por git), con escrituras en fila para no pisarse.

## Etapa 3: webhooks

Ahora la app ya no se cree el "pago aprobado" del navegador: espera el aviso
firmado del proveedor, como en producción. Al pagar, la página de estado
muestra "Confirmando tu pago…" y cambia sola cuando llega el webhook.

- **Route Handlers.** `src/app/api/webhooks/[proveedor]/route.ts` exporta
  `POST`: es un endpoint HTTP normal que cualquier sistema externo puede
  llamar. Las Server Actions, en cambio, solo las llama tu propia UI.
- **El cuerpo crudo.** El handler lee `await request.text()` antes de nada,
  porque la firma se calcula sobre el texto exacto que llegó.
- **Firma HMAC con marca de tiempo.** `src/lib/pagos/firma.ts` usa el mismo
  esquema que Stripe (`t=...,v1=...`), compara con `timingSafeEqual` y
  rechaza firmas de más de 5 minutos.
- **Idempotencia.** `src/lib/pagos/aplicarEvento.ts` guarda el id de cada
  evento y no lo aplica dos veces; un evento atrasado no revive una
  suscripción cancelada. Es una función pura, probada en `tests/`.
- **Webhooks desordenados.** Los avisos pueden llegar en otro orden del que
  ocurrieron. Cada evento trae `creadoEn` y `aplicarEvento.ts` descarta uno más
  viejo que el último aplicado de su mismo grupo (pagos o actualizaciones), para
  que un "pago fallido" atrasado no pise un
  pago aprobado después.
- **Revisar y escribir en la misma transacción.** `cobrarSesionSimulada` en
  `src/lib/pagos/simulado.ts` revisa si la sesión ya se pagó y la cierra en un
  solo paso. Hacerlo en dos pasos deja que dos pestañas paguen la misma sesión.
- **Adaptadores.** Cada proveedor traduce sus webhooks a `EventoDePago`
  (`src/lib/pagos/eventos.ts`). `simulado.ts` firma y envía sus eventos por
  HTTP a la propia app; `stripe.ts` traduce los eventos reales de Stripe.
- **`after()`.** En `src/app/pago-simulado/[sesionId]/acciones.ts`, el envío
  del webhook corre después de responder al navegador.
- **Variables de entorno.** `.env.example` lista todas, con valores ficticios.
  Copia a `.env.local`, que git ignora.

Para probar a mano:

```bash
npm test                                                  # pruebas unitarias
npm run webhook -- <suscripcionId> pago.fallido           # evento firmado (lee .env.local)
npm run webhook -- <suscripcionId> pago.fallido --firma-mala   # responde 400
```

### Stripe en modo de prueba (opcional)

El modo simulado no necesita nada. Para probar con Stripe de verdad, en modo de
prueba y sin cobros: crea una cuenta de Stripe, tres precios mensuales en el
modo de prueba, y llena `PAGOS_PROVEEDOR=stripe` y las variables `STRIPE_*`
de `.env.example`. Los webhooks se reenvían a tu máquina con
`stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
La app se niega a arrancar un pago con una clave que no empiece por `sk_test_`.

## Etapa 4: cuenta del cliente

`/cuenta` muestra el plan, permite cambiarlo, cancelarlo al final del periodo
(o reanudarlo) y cancelarlo de inmediato. Al pagar ya quedas con sesión; para
volver a entrar está `/cuenta/ingresar`.

- **Cookies en el servidor.** `src/lib/sesion.ts` escribe una cookie
  `httpOnly` firmada con HMAC. Solo se puede escribir desde una Server Action o
  un Route Handler (por eso `iniciarSesion` se llama en
  `src/app/checkout/acciones.ts`), y se lee con `cookies()` al renderizar.
  Entrar solo con el correo es una simplificación de la demo, no un patrón
  para producción.
- **Autorización en el servidor.** En `src/app/cuenta/acciones.ts`, las
  acciones nunca reciben un id de suscripción del navegador: lo buscan a partir
  de la cookie, así nadie toca la suscripción de otra persona.
- **`useOptimistic`.** `src/app/cuenta/CambiarPlan.tsx` marca el plan nuevo
  como actual en cuanto haces clic; si el servidor falla, vuelve solo al valor
  real. El costo: como la acción va envuelta en una función del cliente, ese
  formulario necesita JavaScript (los demás funcionan sin él).
- **`useState` para UI local.** `src/app/cuenta/Cancelacion.tsx` pide
  confirmación antes de "Cancelar ahora" sin ir al servidor.
- **`refresh()`.** Después de cada cambio, la acción llama a `refresh()` de
  `next/cache` para volver a renderizar la página con los datos nuevos.
- **`redirect()` dentro de `<Suspense>`.** `src/app/cuenta/page.tsx` manda a
  `/cuenta/ingresar` si no hay sesión.
- **Reglas de negocio en un solo sitio.** Un correo con plan activo no puede
  pagar otro (`src/app/checkout/acciones.ts`); los cambios llegan siempre por
  webhook, igual que con un proveedor real.

## Pruebas de punta a punta

`e2e/checkout.spec.ts` usa Playwright para abrir un navegador real y recorrer
el flujo como un cliente: portada y planes, validación del formulario, pago
rechazado y reintento aprobado, cambio de plan (el clic con `useOptimistic`),
cancelación al final del periodo, reanudación, bloqueo de un segundo plan,
cancelación inmediata, cierre de sesión y entrada con el correo.

- **`webServer` en `playwright.config.ts`.** Playwright compila y arranca la
  app antes de las pruebas, con variables solo para ellas (modo simulado y
  datos en `.data/e2e`).
- **Buscar como lo haría una persona.** Las pruebas encuentran los elementos
  por su rol y su texto (`getByRole`, `getByLabel`), no por clases CSS. Por eso
  dependen de que los formularios sean accesibles (`src/components/Campo.tsx`).
- **Esperas automáticas.** `expect(...).toBeVisible()` reintenta hasta que el
  texto aparece; así se espera el webhook sin `sleep`.
Las pruebas se corren solo en tu máquina; el proyecto no tiene CI ni deploy.

```bash
npm install
npx playwright install chromium   # una vez: descarga el navegador de pruebas
npm run e2e                       # compila, arranca la app en el puerto 3100 y corre las pruebas
```

Si el puerto 3100 está ocupado, detén lo que lo usa antes de correrlas. Los
datos de las pruebas quedan en `.data/e2e`; puedes borrarlos cuando quieras.
Para ver el navegador mientras corren: `npx playwright test --headed`.

## Qué no está probado

- **Stripe.** El adaptador `src/lib/pagos/stripe.ts` nunca se ha ejecutado
  contra Stripe, porque no hay claves de prueba en este proyecto. Para probarlo
  hace falta una cuenta de Stripe en modo de prueba y las variables `STRIPE_*`
  de `.env.example`. Todo lo demás corre en modo simulado.
- **Pruebas de navegador.** Las de `e2e/` están escritas pero todavía no se han
  corrido en ningún equipo: córrelas con `npm run e2e` la primera vez.

## Cómo correrlo

```bash
npm install
npm run dev          # http://localhost:3000, modo simulado, sin claves
npm test             # pruebas unitarias
npm run lint
npm run build
```

Para `npm run build && npm start` (modo producción) hace falta
`SESSION_SECRET` en `.env.local`; copia `.env.example` como punto de partida.
Los datos se guardan en `.data/db.json`; bórralo para empezar de cero.
