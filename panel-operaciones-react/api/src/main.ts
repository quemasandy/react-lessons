// Fábrica que crea la aplicación Nest.
import { NestFactory } from '@nestjs/core';
// Módulo raíz.
import { AppModule } from './app.module.js';

// Arranca el servidor HTTP.
async function bootstrap() {
  // Crea la aplicación a partir del módulo raíz.
  const app = await NestFactory.create(AppModule);
  // Todas las rutas empiezan por /api; el proxy de Vite reenvía ahí las peticiones del navegador.
  app.setGlobalPrefix('api');
  // Escucha en el puerto de la variable PORT o en el 3000.
  await app.listen(process.env.PORT ?? 3000);
// Cierre de bootstrap.
}
// En ESM se puede usar `await` en el nivel superior del módulo.
await bootstrap();
