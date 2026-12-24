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
