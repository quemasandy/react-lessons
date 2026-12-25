// Rol: decorador @Roles('ADMIN') que marca qué roles pueden entrar a un handler.
// Capa: decorador de metadata de Nest; lo lee RolesGuard vía Reflector.
import { Reflector } from '@nestjs/core';
import type { Role } from './auth.types.js';

// createDecorator crea a la vez el decorador y la "llave" tipada para leerlo después.
export const Roles = Reflector.createDecorator<Role[]>();
