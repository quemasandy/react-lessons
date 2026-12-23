// Rol: configuración centralizada (secretos, duraciones, URL de DB).
// Capa: utilidad compartida; la leen los módulos de Nest y el seed.
// Alternativa en producción: @nestjs/config + validación del .env. Aquí priorizamos ver los valores.

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'file:./dev.db',

  // HS256 = HMAC con secreto compartido: quien firma y quien verifica usan la MISMA clave.
  // En producción va en un secret manager (AWS Secrets Manager / SSM), nunca en el repo.
  jwtSecret: process.env.JWT_SECRET ?? 'solo-para-el-laboratorio-cambiame',

  // 01: el access token vive poco. Es la ventana máxima en que un permiso viejo sigue valiendo.
  accessTokenTtlSeconds: Number(process.env.ACCESS_TOKEN_TTL_SECONDS ?? 60),

  // El refresh token vive mucho: es lo que evita pedir la contraseña cada minuto.
  refreshTokenTtlSeconds: Number(process.env.REFRESH_TOKEN_TTL_SECONDS ?? 7 * 24 * 60 * 60),

  // 04: corte global fijado al desplegar ("deployamos un fix: todo token anterior a esta fecha debe refrescarse").
  // Fecha ISO, p. ej. TOKENS_VALID_AFTER=2026-12-21T12:00:00Z. Se combina con el corte guardado en la DB.
  tokensValidAfter: process.env.TOKENS_VALID_AFTER,

  // 05: cada cuánto se borran de la denylist los jti cuyo token ya expiró.
  denylistPurgeSeconds: Number(process.env.DENYLIST_PURGE_SECONDS ?? 60),

  // 06: atributo Secure de las cookies (solo HTTPS). En producción: COOKIE_SECURE=true, sin excepción.
  // En este laboratorio todo es http://localhost, así que por defecto va en false.
  cookieSecure: process.env.COOKIE_SECURE === 'true',
} as const;
