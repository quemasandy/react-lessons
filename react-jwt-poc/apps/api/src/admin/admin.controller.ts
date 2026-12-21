// Rol: endpoints del panel de admin (/api/admin/...). Solo ADMIN, según el token.
// Capa: controller de Nest.
import { Body, Controller, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AdminService } from './admin.service.js';
import {
  ChangeRoleSchema,
  FamilyIdParamSchema,
  GlobalCutoffSchema,
  IdParamSchema,
  type ChangeRoleDto,
  type GlobalCutoffDto,
} from './admin.schemas.js';
import { GlobalCutoffService } from '../auth/global-cutoff.service.js';

// El orden importa: primero autenticar (¿quién eres?), luego autorizar (¿puedes?).
@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(['ADMIN'])
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly cutoff: GlobalCutoffService,
  ) {}

  @Get('global-cutoff')
  getGlobalCutoff() {
    return this.cutoff.snapshot();
  }

  // Afecta a TODOS los usuarios, incluido el admin que lo dispara.
  @Post('global-cutoff')
  @HttpCode(200)
  setGlobalCutoff(@Body({ schema: GlobalCutoffSchema }) body: GlobalCutoffDto) {
    return this.cutoff.cut(body.mode);
  }

  @Get('users')
  listUsers() {
    return this.admin.listUsers();
  }

  @Patch('users/:id/role')
  changeRole(@Param('id', { schema: IdParamSchema }) id: number, @Body({ schema: ChangeRoleSchema }) body: ChangeRoleDto) {
    return this.admin.changeRole(id, body.role);
  }

  // Incrementa tokenVersion: todos los tokens del usuario mueren en su próxima request, sin esperar a `exp`.
  @Post('users/:id/invalidate-sessions')
  @HttpCode(200)
  invalidateSessions(@Param('id', { schema: IdParamSchema }) id: number) {
    return this.admin.invalidateSessions(id);
  }

  @Get('sessions')
  listSessions() {
    return this.admin.listSessions();
  }

  // Revoca la familia completa. No corta al usuario al instante: su access token vale hasta `exp` (≤ 1 min).
  @Post('sessions/:familyId/revoke')
  @HttpCode(204)
  async revokeSession(@Param('familyId', { schema: FamilyIdParamSchema }) familyId: string) {
    await this.admin.revokeSession(familyId);
  }
}
