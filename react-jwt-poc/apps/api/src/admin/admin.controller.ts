// Rol: endpoints del panel de admin (/api/admin/...). Solo ADMIN, según el token.
// Capa: controller de Nest.
import { Body, Controller, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AdminService } from './admin.service.js';
import { ChangeRoleSchema, IdParamSchema, type ChangeRoleDto } from './admin.schemas.js';

// El orden importa: primero autenticar (¿quién eres?), luego autorizar (¿puedes?).
@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(['ADMIN'])
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('users')
  listUsers() {
    return this.admin.listUsers();
  }

  @Patch('users/:id/role')
  changeRole(@Param('id', { schema: IdParamSchema }) id: number, @Body({ schema: ChangeRoleSchema }) body: ChangeRoleDto) {
    return this.admin.changeRole(id, body.role);
  }

  @Get('sessions')
  listSessions() {
    return this.admin.listSessions();
  }

  // Revocar la sesión no corta al usuario al instante: su access token vale hasta `exp` (≤ 1 min).
  @Post('sessions/:id/revoke')
  @HttpCode(204)
  async revokeSession(@Param('id', { schema: IdParamSchema }) id: number) {
    await this.admin.revokeSession(id);
  }
}
