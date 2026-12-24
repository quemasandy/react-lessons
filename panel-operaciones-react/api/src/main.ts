// Fábrica que crea la aplicación Nest.
import { NestFactory } from '@nestjs/core';
// Módulo raíz.
import { AppModule } from './app.module.js';

// Carga las variables de .env si el archivo existe (por ejemplo DATABASE_URL).
try {
  // API nativa de Node.js; no hace falta instalar dotenv.
  process.loadEnvFile('.env');
// Sin .env la API arranca igual, con los datos en memoria.
} catch {
  // Nada que hacer.
}

// Arranca el servidor HTTP.
async function bootstrap() {
  // Crea la aplicación a partir del módulo raíz.
  const app = await NestFactory.create(AppModule);
  // Cierra bien las conexiones (por ejemplo la de PostgreSQL) cuando el proceso recibe Ctrl+C.
  app.enableShutdownHooks();
  // Todas las rutas empiezan por /api; el proxy de Vite reenvía ahí las peticiones del navegador.
  app.setGlobalPrefix('api');
  // Escucha en el puerto de la variable PORT o en el 3000.
  await app.listen(process.env.PORT ?? 3000);
// Cierre de bootstrap.
}
// En ESM se puede usar `await` en el nivel superior del módulo.
await bootstrap();
