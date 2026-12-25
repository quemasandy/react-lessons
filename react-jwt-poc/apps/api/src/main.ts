// Rol: punto de entrada. Crea la app Nest y la pone a escuchar.
// Capa: bootstrap de Nest.
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { config } from './config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(config.port);
  console.log(`API escuchando en http://localhost:${config.port}/api`);
}
await bootstrap();
