# Catálogo con pedidos en GraphQL

Una feature completa, desde la tabla en PostgreSQL hasta la pantalla en React: un catálogo de productos donde el cliente arma y confirma un pedido, todo sobre una API GraphQL.

## Qué vas a aprender

- **Diseño de esquemas GraphQL:** tipos, consultas, mutaciones, paginación y errores pensados para el cliente.
- **GraphQL en React:** consultas y mutaciones con Apollo Client, caché normalizada y actualización de la UI después de un cambio.
- **Manejo de errores de punta a punta:** validación en la base de datos, en el servidor y mensajes claros en la pantalla.
- **Modelado de datos:** relaciones entre productos, pedidos y líneas de pedido en PostgreSQL.
- **Rendimiento:** evitar el problema N+1 con DataLoader.

## Stack sugerido

- Backend: NestJS + GraphQL (Apollo Server, enfoque code-first) + TypeScript
- Base de datos: PostgreSQL con Prisma o TypeORM
- Frontend: React + Vite + TypeScript, Apollo Client, React Router
- Tipos generados: GraphQL Code Generator
- Pruebas: Jest para los resolvers, Vitest + React Testing Library en el cliente

## Hitos

1. Modelo de datos en PostgreSQL: productos, pedidos y líneas de pedido.
2. Esquema GraphQL con consultas de catálogo, filtros y paginación.
3. Pantalla de catálogo en React con Apollo Client y tipos generados.
4. Mutaciones para armar el carrito y confirmar el pedido, con actualización de caché.
5. Manejo de errores de punta a punta (stock insuficiente, datos inválidos).
6. DataLoader contra N+1, pruebas de resolvers y componentes.

## Cómo levantarlo

Necesitas Node.js 22.12 o más reciente y Docker.

```bash
# Entra a la carpeta del proyecto.
cd catalogo-graphql-react
# Instala la herramienta que arranca API y web a la vez.
npm install
# Crea los .env desde los ejemplos, instala api y web, levanta PostgreSQL, aplica migraciones y carga el seed.
npm run setup
# Arranca la API (http://localhost:4000/graphql) y la web (http://localhost:5173).
npm run dev
```

Otros comandos útiles desde esta carpeta:

```bash
# Pruebas unitarias de la API, e2e contra la base catalogo_test y pruebas de componentes.
npm test
# Regenera api/schema.gql y los tipos de web/src/gql después de cambiar el esquema.
npm run codegen
# Detiene PostgreSQL (los datos se conservan en el volumen).
npm run db:down
```

En `http://localhost:4000/graphql` tienes Apollo Sandbox para escribir consultas a mano. Si quieres ver cada consulta SQL que hace Prisma, arranca la API con `PRISMA_LOG_QUERIES=1 npm --prefix api run dev`.

## Cómo está armado

```
catalogo-graphql-react/
├── docker-compose.yml        PostgreSQL 17 con las bases catalogo y catalogo_test
├── api/                      NestJS 12 + GraphQL code-first (Apollo Server) + Prisma 7
│   ├── prisma/schema.prisma  Tablas Product, Order y OrderItem
│   ├── prisma/migrations/    SQL versionado, con CHECK de stock y cantidades
│   ├── prisma/seed.ts        14 productos de ejemplo
│   ├── schema.gql            Esquema GraphQL generado desde los resolvers
│   ├── src/products/         Catálogo: filtros y paginación por cursor
│   ├── src/orders/           Pedidos: crear con reserva de stock y máquina de estados
│   ├── src/loaders/          DataLoader contra el N+1
│   └── src/common/           Errores con código, validación y filtro de errores
└── web/                      React 19 + Vite + Apollo Client 4 + React Router
    ├── src/graphql/          Operaciones; codegen genera sus tipos en src/gql
    ├── src/apollo/           Cliente y caché (paginación relay)
    ├── src/cart/             Carrito con useReducer y localStorage
    ├── src/pages/            Catálogo, carrito, pedidos y detalle
    └── src/lib/errors.ts     Traduce los errores de Apollo para la pantalla
```

### El esquema GraphQL

- `products(filter, first, after)` devuelve una connection: `edges { cursor node }`, `pageInfo { hasNextPage endCursor }` y `totalCount`.
- `categories`, `product(id)`, `orders(status, first)` y `order(id)`.
- `createOrder(input)` crea el pedido y descuenta stock en una transacción.
- `updateOrderStatus(input)` sigue la máquina `PENDING → CONFIRMED → SHIPPED → DELIVERED`, con `CANCELLED` posible antes del envío (devuelve el stock).
- Campos calculados por el servidor: `Product.inStock`, `OrderItem.subtotalCents`, `OrderItem.product` (con DataLoader) y `Order.allowedTransitions`.

### Los errores de punta a punta

Cada error de negocio llega en `errors[0].extensions.code` con datos para la pantalla:

| Código | Cuándo | Datos extra |
| --- | --- | --- |
| `BAD_USER_INPUT` | Falla la validación de class-validator o un id no es UUID | `fields: [{ field, messages }]` |
| `NOT_FOUND` | El producto o el pedido no existe | `resource`, `id` |
| `INSUFFICIENT_STOCK` | Alguna línea pide más de lo que hay | `shortages: [{ productName, requested, available }]` |
| `INVALID_STATUS_TRANSITION` | Cambio de estado no permitido | `from`, `to`, `allowed` |
| `INTERNAL_SERVER_ERROR` | Cualquier fallo inesperado | ninguno: el mensaje real queda en el log del servidor |

La base también se protege sola: los `CHECK` de la migración impiden stock negativo aunque el código tuviera un error.

### Pruebas

- `api`: Vitest. Las unitarias prueban la máquina de estados, la unión de líneas, el DataLoader, el filtro de errores y la validación. Las e2e levantan la API completa contra `catalogo_test`, incluida una carrera entre dos compras por las últimas unidades.
- `web`: Vitest + Testing Library + `MockedProvider` de Apollo para el catálogo paginado, el carrito con sus errores y los cambios de estado.

La sección «Stack sugerido» mencionaba Jest para los resolvers. Se usa Vitest en las dos partes: NestJS 12 se publica como módulos ES y Jest solo los carga de forma nativa desde Node 24.9.
