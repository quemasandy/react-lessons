// Rol: decorador de parámetro @CurrentUser() para recibir request.user en un handler.
// Capa: param decorator de Nest (azúcar sintáctico sobre la request de Express).
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthenticatedUser } from './auth.types.js';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
  return ctx.switchToHttp().getRequest<Request>().user!;
});
