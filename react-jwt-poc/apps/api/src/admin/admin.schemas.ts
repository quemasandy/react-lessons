// Rol: esquemas de validación (Zod) para los endpoints de administración.
// Capa: DTOs, aplicados por StandardSchemaValidationPipe.
import { z } from 'zod';
import { ROLES } from '../auth/auth.types.js';

export const ChangeRoleSchema = z.object({ role: z.enum(ROLES) });
export type ChangeRoleDto = z.infer<typeof ChangeRoleSchema>;

// z.coerce convierte el ":id" de la URL (siempre string) a número.
export const IdParamSchema = z.coerce.number().int().positive();

export const FamilyIdParamSchema = z.string().min(1).max(100);

export const GlobalCutoffSchema = z.object({ mode: z.enum(['REFRESH', 'LOGIN']) });
export type GlobalCutoffDto = z.infer<typeof GlobalCutoffSchema>;

// Nuestros jti son UUID v4: validar el formato evita guardar basura en la denylist.
export const RevokeJtiSchema = z.object({ jti: z.uuid() });
export type RevokeJtiDto = z.infer<typeof RevokeJtiSchema>;
