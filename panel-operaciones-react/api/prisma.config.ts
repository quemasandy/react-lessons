// Configuración de la CLI de Prisma (migraciones, semilla y conexión).
import { defineConfig } from 'prisma/config';

// Carga las variables de .env si existe; la CLI de Prisma 7 ya no lo hace sola.
try {
  // API nativa de Node.js para leer un archivo .env.
  process.loadEnvFile('.env');
// Si no hay .env, se usan las variables del entorno tal cual.
} catch {
  // Nada que hacer.
}

// Configuración exportada.
export default defineConfig({
  // Dónde está el esquema.
  schema: 'prisma/schema.prisma',
  // Opciones de migraciones.
  migrations: {
    // Carpeta con el SQL de cada migración, que sí se guarda en Git.
    path: 'prisma/migrations',
    // Comando de `npx prisma db seed`.
    seed: 'tsx prisma/seed.ts',
  // Cierre de migrations.
  },
  // Conexión; puede faltar en `prisma generate`, que no necesita base de datos.
  datasource: {
    // URL de PostgreSQL desde la variable de entorno.
    url: process.env.DATABASE_URL ?? '',
  // Cierre de datasource.
  },
// Cierre de la configuración.
});
