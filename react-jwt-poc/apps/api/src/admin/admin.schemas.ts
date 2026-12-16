// Rol: esquemas de validación (Zod) para los endpoints de administración.
// Capa: DTOs, aplicados por StandardSchemaValidationPipe.
import { z } from 'zod';
import { ROLES } from '../auth/auth.types.js';

export const ChangeRoleSchema = z.object({ role: z.enum(ROLES) });
export type ChangeRoleDto = z.infer<typeof ChangeRoleSchema>;

// z.coerce convierte el ":id" de la URL (siempre string) a número.
export const UserIdParamSchema = z.coerce.number().int().positive();
