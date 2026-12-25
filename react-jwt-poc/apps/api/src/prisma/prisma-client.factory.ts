// Rol: fábrica del PrismaClient con el driver adapter de SQLite.
// Capa: persistencia. La usan PrismaService (dentro de Nest) y el seed (fuera de Nest).
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';
import { config } from '../config.js';

export function createPrismaClient(): PrismaClient {
  // Prisma 7 habla con la DB a través de un "driver adapter" en vez de un motor binario propio.
  const adapter = new PrismaBetterSqlite3({ url: config.databaseUrl });
  return new PrismaClient({ adapter });
}
