// Rol: guard de autorización. Decide si el usuario (ya autenticado) tiene el rol requerido.
// Capa: guard de Nest. Debe ir DESPUÉS de AccessTokenGuard, que es quien llena request.user.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Roles } from './roles.decorator.js';
import { forbidden, unauthorized } from './auth-errors.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // getAllAndOverride: si el método tiene @Roles, gana sobre el de la clase.
    const required = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest<Request>().user;
    if (!user) throw unauthorized('NO_TOKEN', 'RolesGuard necesita que AccessTokenGuard corra antes');

    // EL PROBLEMA DE 00-base: `user.role` salió del token firmado hace hasta 24h.
    // Si en la DB ya no es ADMIN, este guard no lo sabe.
    if (!required.includes(user.role)) {
      throw forbidden('INSUFFICIENT_ROLE', `Se requiere rol ${required.join(' o ')}; tu token dice ${user.role}`);
    }
    return true;
  }
}
