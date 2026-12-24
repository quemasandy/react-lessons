# Checkout con suscripciones en Next.js

Una página de planes, un pago de prueba y una cuenta de cliente donde puede cambiar o cancelar su plan. Todo en Next.js con App Router, usando un proveedor de pagos en modo de prueba.

## Qué vas a aprender

- **Next.js App Router:** rutas, layouts y la diferencia entre componentes de servidor y de cliente.
- **Formularios con validación:** formularios en React con validación en cliente y en servidor, usando Server Actions.
- **Webhooks:** recibir y verificar los eventos del proveedor de pagos y mantener el estado de la suscripción al día.
- **Autenticación y cuenta de usuario:** páginas protegidas y un portal del cliente.
- **Full stack en una sola app:** rutas de API, acceso a base de datos y renderizado en el servidor.

## Stack sugerido

- Next.js (App Router) + TypeScript
- Formularios: React Hook Form + Zod
- Pagos: Stripe en modo de prueba (Checkout, Billing y webhooks)
- Base de datos: PostgreSQL con Prisma
- Autenticación: Auth.js (NextAuth)
- Estilos: Tailwind CSS
- Pruebas: Playwright para el flujo de compra

## Hitos

1. Proyecto Next.js con App Router, layout y página de planes renderizada en el servidor.
2. Registro e inicio de sesión con páginas protegidas.
3. Formulario de datos del cliente con validación en cliente y servidor.
4. Pago de prueba de un plan con el proveedor en modo de prueba.
5. Endpoint de webhooks que verifica la firma y guarda el estado de la suscripción.
6. Cuenta del cliente para cambiar o cancelar su plan, y prueba de punta a punta del flujo.
