# Panel de operaciones en vivo

Un tablero interno de pedidos o entregas que se actualiza solo. El frontend en React consume una API propia en NestJS y recibe los cambios en tiempo real por WebSocket.

## Qué vas a aprender

- **Datos del servidor en React:** pedir, cachear e invalidar datos con TanStack Query, con estados de carga y error bien resueltos.
- **Tablas de operaciones:** filtros, orden, paginación y búsqueda sobre muchos registros, el tipo de pantalla que más se repite en paneles internos.
- **Tiempo real:** suscribirte a eventos por WebSocket y actualizar la caché sin recargar la página.
- **Full stack con tu propia API:** diseñar los endpoints en NestJS pensando en lo que necesita la pantalla.
- **TypeScript de punta a punta:** tipos compartidos entre la API y el cliente.

## Stack sugerido

- Frontend: React + Vite + TypeScript, TanStack Query, TanStack Table, React Router
- Backend: NestJS + TypeScript, WebSocket Gateway (Socket.IO)
- Base de datos: PostgreSQL (con Prisma o TypeORM)
- Pruebas: Vitest + React Testing Library en el cliente, Jest en la API

## Hitos

1. API en NestJS con un CRUD de pedidos y datos de prueba.
2. Lista de pedidos en React con TanStack Query y estados de carga y error.
3. Tabla con filtros por estado y fecha, orden y paginación.
4. Vista de detalle y cambio de estado de un pedido (mutación con actualización optimista).
5. Eventos en tiempo real por WebSocket: un pedido nuevo o cambiado aparece sin recargar.
6. Pruebas de los componentes principales y despliegue sencillo.

## Cómo arrancarlo

Necesitas dos terminales: una para la API y otra para la interfaz.

```bash
# Terminal 1: entra en la API de NestJS.
cd panel-operaciones-react/api
# Instala las dependencias exactas de package-lock.json.
npm ci
# Arranca la API en http://localhost:3000 y la reinicia al guardar.
npm run start:dev
```

```bash
# Terminal 2: entra en la aplicación de React.
cd panel-operaciones-react/web
# Instala las dependencias exactas de package-lock.json.
npm ci
# Arranca Vite; reenvía las peticiones /api a la API de la terminal 1.
npm run dev
```

### Con PostgreSQL (opcional)

Sin `DATABASE_URL`, la API guarda los pedidos en memoria y se reinician al apagarla. Para guardarlos en PostgreSQL necesitas Docker:

```bash
# Dentro de panel-operaciones-react/api: copia la configuración de ejemplo (usuario y contraseña solo locales).
cp .env.example .env
# Arranca PostgreSQL en un contenedor (puerto 5432).
npm run db:up
# Crea las tablas aplicando las migraciones de prisma/migrations.
npm run db:migrate
# Carga los 60 pedidos de ejemplo.
npm run db:seed
# Arranca la API; ahora lee y escribe en PostgreSQL.
npm run start:dev
```

- La pantalla guarda filtros, orden, página y pedido abierto en la dirección (por ejemplo `/?status=pendiente&sortBy=total&selected=PED-1003`): puedes recargar, compartir el enlace o usar el botón Atrás.
- Para ver el estado de error, detén la API y pulsa «Reintentar».
- La API simula pedidos en vivo: cada 5 segundos entra uno nuevo o avanza uno abierto, y la tabla se actualiza sola. Cambia el ritmo con `SIMULATION_INTERVAL_MS=2000 npm run start:dev` o apágalo con `SIMULATION_INTERVAL_MS=0`.
- `SIMULATED_LATENCY_MS` (300 por defecto) retrasa cada respuesta para que veas los estados de carga.
- Comprobaciones en cada carpeta: `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. En `api`, además, `npm run test:e2e`; con `TEST_DATABASE_URL` apuntando a un PostgreSQL de pruebas, también corre la prueba del repositorio con base de datos. GitHub Actions las ejecuta en cada push que toque esta carpeta.
