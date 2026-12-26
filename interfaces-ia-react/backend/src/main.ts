import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule.forRoot());
  // Todas las rutas cuelgan de /api, que es lo que Vite reenvía al backend.
  app.setGlobalPrefix('api');
  // Permite cerrar los streams abiertos al detener el servidor (Ctrl+C).
  app.enableShutdownHooks();
  const port = app.get(ConfigService<Env, true>).get('PORT', { infer: true });
  // Solo escucha en la máquina local: el panel no queda expuesto en la red.
  await app.listen(port, '127.0.0.1');
}
await bootstrap();
