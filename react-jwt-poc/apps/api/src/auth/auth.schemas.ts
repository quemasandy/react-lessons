// Rol: esquemas de validación (Zod) para los bodies de auth.
// Capa: DTOs. Nest 12 los aplica con StandardSchemaValidationPipe vía @Body({ schema }).
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof LoginSchema>;

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshDto = z.infer<typeof RefreshSchema>;
