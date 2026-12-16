// Rol: endpoints HTTP de autenticación (/api/auth/login, /api/auth/me).
// Capa: controller de Nest. Traduce HTTP <-> AuthService; sin lógica de negocio.
import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { CurrentUser } from './current-user.decorator.js';
import { LoginSchema, type LoginDto } from './auth.schemas.js';
import type { AuthenticatedUser } from './auth.types.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: LoginSchema }) body: LoginDto) {
    return this.auth.login(body.email, body.password);
  }

  // Devuelve lado a lado lo que DICE el token y lo que HAY en la DB, para ver la desincronización.
  @Get('me')
  @UseGuards(AccessTokenGuard)
  async me(@CurrentUser() user: AuthenticatedUser) {
    const dbUser = await this.auth.findUser(user.id);
    return {
      fromToken: { id: user.id, email: user.email, role: user.role },
      fromDatabase: dbUser,
      inSync: dbUser?.role === user.role,
    };
  }
}
