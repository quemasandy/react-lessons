// Punto de entrada de la API.

// Carga las variables de .env antes que cualquier otra cosa.
import 'dotenv/config';
// Fábrica de aplicaciones de NestJS.
import { NestFactory } from '@nestjs/core';
// Pipe de validación configurado con nuestros errores.
import { createValidationPipe } from './common/validation';
// Módulo raíz.
import { AppModule } from './app.module';

// Arranca la aplicación.
async function bootstrap(): Promise<void> {
  // Crea la app de NestJS sobre Express.
  const app = await NestFactory.create(AppModule);
  // Permite peticiones desde el frontend de Vite (otro puerto = otro origen).
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' });
  // Valida todos los argumentos con class-validator.
  app.useGlobalPipes(createValidationPipe());
  // Cierra Prisma con orden al recibir Ctrl+C.
  app.enableShutdownHooks();
  // Puerto de la API.
  const port = Number(process.env.PORT ?? 4000);
  // Empieza a escuchar.
  await app.listen(port);
  // Mensaje con la URL del Sandbox.
  console.log(`API GraphQL lista en http://localhost:${port}/graphql`);
} // Cierra el bloque.

// Ejecutamos el arranque.
void bootstrap();
