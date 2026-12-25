// Rol: configuración del CLI de Prisma (migraciones, seed, URL de la DB).
// Capa: herramienta de desarrollo; Nest no importa este archivo.
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Prisma 7 ya no lee .env solo; usamos un default para no necesitar dotenv.
    url: process.env.DATABASE_URL ?? 'file:./dev.db',
  },
});
