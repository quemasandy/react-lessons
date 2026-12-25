// Rol: configuración de la app HTTP compartida entre main.ts y los tests e2e.
// Capa: bootstrap de Nest.
import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';

export function configureApp(app: INestApplication) {
  // Todas las rutas cuelgan de /api: el proxy de Vite reenvía /api/* al backend.
  app.setGlobalPrefix('api');
  // 06: llena request.cookies. Es un middleware de Express: corre antes que los guards.
  app.use(cookieParser());
}
