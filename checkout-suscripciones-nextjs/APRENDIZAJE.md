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
npm run webhook -- <suscripcionId> pago.fallido           # evento firmado
npm run webhook -- <suscripcionId> pago.fallido --firma-mala   # responde 400
```

### Stripe en modo de prueba (opcional)

El modo simulado no necesita nada. Para probar con Stripe de verdad, en modo de
prueba y sin cobros: crea una cuenta de Stripe, tres precios mensuales en el
modo de prueba, y llena `PAGOS_PROVEEDOR=stripe` y las variables `STRIPE_*`
de `.env.example`. Los webhooks se reenvían a tu máquina con
`stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
La app se niega a arrancar un pago con una clave que no empiece por `sk_test_`.

## Cómo correrlo

```bash
npm install
npm run dev
# abre http://localhost:3000
```
