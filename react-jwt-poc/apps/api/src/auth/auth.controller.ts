// Rol: endpoints HTTP de autenticación (/api/auth/login, refresh, logout, me). Decide POR DÓNDE viajan los tokens:
// cookies httpOnly para el navegador (06) o el body JSON para clientes nativos.
// Capa: controller de Nest. Traduce HTTP <-> AuthService; sin lógica de negocio.
import { Body, Controller, Get, Headers, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { GlobalCutoffService } from './global-cutoff.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { CurrentUser } from './current-user.decorator.js';
import { SkipCsrf } from './csrf.guard.js';
import { COOKIE, clearSessionCookies, setSessionCookies } from './auth-cookies.js';
import { unauthorized } from './auth-errors.js';
import {
  LoginSchema,
  LogoutSchema,
  RefreshRequestSchema,
  RevokeTokenSchema,
  type LoginDto,
  type LogoutDto,
  type RefreshRequestDto,
  type RevokeTokenDto,
} from './auth.schemas.js';
import type { AuthenticatedUser } from './auth.types.js';

interface IssuedSession {
  accessToken: string;
  accessExpiresAt: string;
  refreshToken: string;
  refreshExpiresAt: string;
  claims: unknown;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cutoff: GlobalCutoffService,
  ) {}

  // Por defecto, cookies. Un cliente nativo pide los tokens en el body con `X-Token-Transport: body`.
  // passthrough: true deja usar `res` para Set-Cookie y, aun así, devolver el valor y que Nest lo serialice.
  @Post('login')
  @HttpCode(200)
  @SkipCsrf()
  async login(
    @Body({ schema: LoginSchema }) body: LoginDto,
    @Headers('user-agent') userAgent: string | undefined,
    @Headers('x-token-transport') transport: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.login(body.email, body.password, userAgent);
    return transport === 'body' ? session : this.deliverInCookies(res, session);
  }

  // SIN AccessTokenGuard: se llama justamente cuando el access token ya expiró.
  // Regla: los tokens nuevos salen por el MISMO canal por el que entró el refresh token. Si entró por cookie,
  // salen por cookie, aunque pidan otra cosa: si no, un XSS podría llamar aquí y leer el refresh token del body.
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Body({ schema: RefreshRequestSchema }) body: RefreshRequestDto,
    @Req() req: Request,
    @Headers('user-agent') userAgent: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (body?.refreshToken) return this.auth.refresh(body.refreshToken, userAgent);

    const fromCookie: string | undefined = req.cookies?.[COOKIE.refresh];
    if (!fromCookie) throw unauthorized('REFRESH_INVALID', 'Falta el refresh token (ni cookie ni body)');
    try {
      // El servidor renueva la sesión con Set-Cookie: el JavaScript del front nunca ve un token.
      return this.deliverInCookies(res, await this.auth.refresh(fromCookie, userAgent));
    } catch (err) {
      // Sesión muerta (revocada, reutilizada, vencida): limpiamos las cookies para no reenviar basura.
      clearSessionCookies(res);
      throw err;
    }
  }

  // Logout real: revoca la sesión (familia de refresh tokens) y el access token (denylist, 05), y borra las cookies.
  @Post('logout')
  @HttpCode(204)
  async logout(@Body({ schema: LogoutSchema }) body: LogoutDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(body?.refreshToken ?? req.cookies?.[COOKIE.refresh], body?.accessToken ?? req.cookies?.[COOKIE.access]);
    clearSessionCookies(res);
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
  async logoutEverywhere(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.logoutEverywhere(user.id);
    clearSessionCookies(res);
    return result;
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

  // Los tokens van a cookies httpOnly; el body solo lleva lo que la UI necesita mostrar (nada secreto).
  private deliverInCookies(res: Response, session: IssuedSession) {
    setSessionCookies(res, {
      accessToken: session.accessToken,
      accessExpiresAt: new Date(session.accessExpiresAt),
      refreshToken: session.refreshToken,
      refreshExpiresAt: new Date(session.refreshExpiresAt),
    });
    return {
      tokenTransport: 'cookie' as const,
      claims: session.claims,
      accessExpiresAt: session.accessExpiresAt,
      refreshExpiresAt: session.refreshExpiresAt,
    };
  }
}
