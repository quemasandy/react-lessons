// Rol: endpoints HTTP de autenticación (/api/auth/login, refresh, logout, me).
// Capa: controller de Nest. Traduce HTTP <-> AuthService; sin lógica de negocio.
import { Body, Controller, Get, Headers, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { GlobalCutoffService } from './global-cutoff.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { CurrentUser } from './current-user.decorator.js';
import {
  LoginSchema,
  LogoutSchema,
  RefreshSchema,
  RevokeTokenSchema,
  type LoginDto,
  type LogoutDto,
  type RefreshDto,
  type RevokeTokenDto,
} from './auth.schemas.js';
import type { AuthenticatedUser } from './auth.types.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cutoff: GlobalCutoffService,
  ) {}

  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: LoginSchema }) body: LoginDto, @Headers('user-agent') userAgent?: string) {
    return this.auth.login(body.email, body.password, userAgent);
  }

  // SIN AccessTokenGuard: se llama justamente cuando el access token ya expiró.
  // La credencial aquí es el refresh token del body.
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: RefreshSchema }) body: RefreshDto, @Headers('user-agent') userAgent?: string) {
    return this.auth.refresh(body.refreshToken, userAgent);
  }

  // Logout real: revoca la familia entera (la sesión) y, desde 05, también el access token si viene en el body.
  @Post('logout')
  @HttpCode(204)
  async logout(@Body({ schema: LogoutSchema }) body: LogoutDto) {
    await this.auth.logout(body.refreshToken, body.accessToken);
  }

  // 05: revoca UN access token. SIN guard, como en RFC 7009: tener el token ya prueba que puedes matarlo.
  // Siempre 200, aunque el token sea inválido o ya haya vencido: no le damos pistas a quien prueba tokens.
  @Post('revoke')
  @HttpCode(200)
  revoke(@Body({ schema: RevokeTokenSchema }) body: RevokeTokenDto) {
    return this.auth.revokeAccessToken(body.token);
  }

  // Requiere un access token válido: se invalida la versión del usuario autenticado, no la de otro.
  @Post('logout-all')
  @HttpCode(200)
  @UseGuards(AccessTokenGuard)
  logoutEverywhere(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.logoutEverywhere(user.id);
  }

  // Devuelve lado a lado lo que DICE el token y lo que HAY en la DB, para ver la desincronización.
  @Get('me')
  @UseGuards(AccessTokenGuard)
  async me(@CurrentUser() user: AuthenticatedUser) {
    const dbUser = await this.auth.findUser(user.id);
    return {
      fromToken: {
        id: user.id,
        email: user.email,
        role: user.role,
        tokenVersion: user.claims.tokenVersion,
        iat: user.claims.iat,
        jti: user.claims.jti,
      },
      globalCutoff: this.cutoff.snapshot(),
      fromDatabase: dbUser,
      inSync: dbUser?.role === user.role && dbUser?.tokenVersion === user.claims.tokenVersion,
    };
  }
}
