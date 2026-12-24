// Cliente generado de Prisma.
import { PrismaClient } from '../src/generated/prisma/client.js';
// Adaptador de PostgreSQL.
import { PrismaPg } from '@prisma/adapter-pg';
// Los mismos pedidos de ejemplo que usa el repositorio en memoria.
import { createSeedOrders } from '../src/orders/orders.seed.js';

// Semilla: deja la tabla con los 60 pedidos ficticios de siempre. Se ejecuta con `npm run db:seed`.
async function main() {
  // Conexión con la URL de .env, que prisma.config.ts ya cargó.
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  // Pedidos de ejemplo.
  const orders = createSeedOrders();
  // Todo o nada: si algo falla, la tabla queda como estaba.
  await prisma.$transaction([
    // Vacía la tabla.
    prisma.order.deleteMany(),
    // Inserta los pedidos con su número fijo (PED-1001 → 1001).
    prisma.order.createMany({
      // Convierte cada pedido de la API en una fila.
      data: orders.map((order) => ({
        // Número a partir del id.
        number: Number(order.id.replace('PED-', '')),
        // Cliente.
        customer: order.customer,
        // Estado.
        status: order.status,
        // Total; Prisma lo guarda como NUMERIC.
        total: order.total,
        // Fecha de texto a Date.
        createdAt: new Date(order.createdAt),
      // Cierre del map.
      })),
    // Cierre de createMany.
    }),
    // Al insertar números a mano, el contador automático no avanza: se lleva al máximo para que el siguiente sea 1061.
    prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('orders', 'number'), (SELECT MAX("number") FROM orders))`,
  // Cierre de la transacción.
  ]);
  // Mensaje en la terminal.
  console.log(`Semilla lista: ${orders.length} pedidos`);
  // Cierra la conexión.
  await prisma.$disconnect();
// Cierre de main.
}

// Ejecuta la semilla y termina con error si falla.
main().catch((error: unknown) => {
  // Muestra el error.
  console.error(error);
  // Código de salida distinto de cero.
  process.exit(1);
// Cierre del catch.
});
