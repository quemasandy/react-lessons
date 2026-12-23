// Rol: protección CSRF (double-submit cookie). En requests que modifican algo y que viajan con cookies de sesión,
// exige el header X-CSRF-Token igual a la cookie csrf_token.
// Capa: guard GLOBAL de Nest (APP_GUARD): corre antes que los guards de cada controller.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { COOKIE } from './auth-cookies.js';
import { forbidden } from './auth-errors.js';

// Marca handlers que no necesitan el chequeo (login: todavía no hay sesión que "montar").
export const SkipCsrf = Reflector.createDecorator<boolean>({ transform: () => true });

// GET/HEAD/OPTIONS no deben cambiar nada: no hace falta protegerlos (y un <img src> de otro sitio solo puede hacer GET).
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!UNSAFE_METHODS.has(request.method)) return true;
    if (this.reflector.getAllAndOverride(SkipCsrf, [context.getHandler(), context.getClass()])) return true;

    const cookies: Record<string, string | undefined> = request.cookies ?? {};
    // CSRF existe porque el navegador adjunta las cookies SOLO. Un cliente que manda el token en un header
    // (Bearer, app móvil, curl) no es atacable así: ningún sitio ajeno puede hacer que el navegador agregue ese header.
    const carriesSessionCookies = Boolean(cookies[COOKIE.access] || cookies[COOKIE.refresh]);
    if (!carriesSessionCookies) return true;

    const fromHeader = request.headers['x-csrf-token'];
    const fromCookie = cookies[COOKIE.csrf];
    if (typeof fromHeader !== 'string' || !fromCookie || !safeEqual(fromHeader, fromCookie)) {
      throw forbidden('CSRF_INVALID', 'Falta el header X-CSRF-Token o no coincide con la cookie csrf_token');
    }
    return true;
  }
}

// Comparación en tiempo constante: no revela cuántos caracteres coinciden.
function safeEqual(a: string, b: string): boolean {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}
