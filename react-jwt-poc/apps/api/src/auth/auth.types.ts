// Rol: tipos compartidos de autenticación (roles, payload del JWT, usuario en la request).
// Capa: tipos puros; los usan guards, services y controllers.

export const ROLES = ['ADMIN', 'OPERATOR'] as const;
export type Role = (typeof ROLES)[number];

// Lo que viaja DENTRO del JWT. Cualquiera puede leerlo (es base64, no cifrado),
// pero nadie puede modificarlo sin invalidar la firma.
export interface AccessTokenPayload {
  sub: string; // "subject": el id del usuario. El estándar (RFC 7519) lo define como string.
  email: string;
  role: Role; // El permiso queda "congelado" aquí hasta que el token expire.
  tokenVersion: number; // 03: debe coincidir con user.tokenVersion en la DB, o el token está invalidado.
  jti?: string; // 05: "JWT ID", identificador único de ESTE token. Permite revocarlo solo a él.
  iat?: number; // issued at (segundos epoch). Lo agrega la librería al firmar.
  exp?: number; // expiration (segundos epoch). Derivado de expiresIn.
}

// Lo que el guard deja en request.user para el resto del pipeline.
export interface AuthenticatedUser {
  id: number;
  email: string;
  role: Role;
  claims: AccessTokenPayload;
}

// Augmentación de tipos de Express: así request.user está tipado en toda la app.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
