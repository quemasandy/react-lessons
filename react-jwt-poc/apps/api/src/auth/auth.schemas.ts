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

// 06: el refresh token puede llegar en el body (clientes nativos) o en la cookie (navegador). Sin body → undefined.
export const RefreshRequestSchema = z.object({ refreshToken: z.string().min(1).optional() }).optional();
export type RefreshRequestDto = z.infer<typeof RefreshRequestSchema>;

// 05: el logout puede traer también el access token, para que muera YA y no dentro de ≤ 1 min.
// 06: ambos son opcionales porque el navegador los manda en cookies.
export const LogoutSchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
    accessToken: z.string().min(1).optional(),
  })
  .optional();
export type LogoutDto = z.infer<typeof LogoutSchema>;

// 05: al estilo de RFC 7009 (OAuth Token Revocation): quien tiene el token puede revocarlo.
export const RevokeTokenSchema = z.object({ token: z.string().min(1) });
export type RevokeTokenDto = z.infer<typeof RevokeTokenSchema>;
