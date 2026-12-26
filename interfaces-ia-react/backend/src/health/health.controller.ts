import { Controller, Get } from '@nestjs/common';

// Ruta mínima para comprobar que el backend está vivo: GET /api/health.
@Controller('health')
export class HealthController {
  @Get()
  check() {
    // No toca el modelo ni el disco: solo dice que el proceso responde.
    return { status: 'ok' };
  }
}
