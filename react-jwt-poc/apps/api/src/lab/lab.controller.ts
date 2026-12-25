// Rol: endpoints "sonda" que el Token Lab llama para observar qué acepta o rechaza el servidor.
// Capa: controller de Nest. Sin service: solo devuelve lo que los guards dejaron pasar.
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';

@Controller('lab')
@UseGuards(AccessTokenGuard, RolesGuard)
export class LabController {
  // Cualquier usuario autenticado.
  @Get('ping')
  ping(@CurrentUser() user: AuthenticatedUser) {
    return { ok: true, message: `Hola ${user.email}`, serverTime: new Date().toISOString() };
  }

  // Solo ADMIN... según lo que diga el token.
  @Get('admin-report')
  @Roles(['ADMIN'])
  adminReport(@CurrentUser() user: AuthenticatedUser) {
    return {
      ok: true,
      report: 'Reporte confidencial: ventas Q4 = 1.000.000',
      grantedBecause: `tu token dice role=${user.role}`,
    };
  }
}
