// Configuración de la CLI de Prisma 7 (migraciones, seed y conexión).

// Carga las variables de .env en process.env; Prisma 7 ya no lo hace por su cuenta.
import 'dotenv/config';
// defineConfig da autocompletado a la configuración.
import { defineConfig } from 'prisma/config';

// Exportamos la configuración que usa la CLI de Prisma.
export default defineConfig({
  // Ruta al archivo del esquema.
  schema: 'prisma/schema.prisma',
  // Opciones de migraciones.
  migrations: {
    // Carpeta donde se guardan las migraciones SQL versionadas en Git.
    path: 'prisma/migrations',
    // Comando que ejecuta `prisma db seed` para cargar datos de ejemplo.
    seed: 'tsx prisma/seed.ts',
  }, // Cierra el bloque.
  // Conexión que usan la CLI y las migraciones.
  datasource: {
    // URL de PostgreSQL tomada de DATABASE_URL. Si falta, `prisma generate` funciona igual (no necesita base) y las migraciones fallan con un aviso claro.
    url: process.env.DATABASE_URL ?? '',
  }, // Cierra el bloque.
}); // Cierra el bloque.
