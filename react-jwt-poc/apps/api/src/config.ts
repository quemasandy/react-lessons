// Rol: configuración centralizada (secretos, duraciones, URL de DB).
// Capa: utilidad compartida; la leen los módulos de Nest y el seed.
// Alternativa en producción: @nestjs/config + validación del .env. Aquí priorizamos ver los valores.

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'file:./dev.db',

  // HS256 = HMAC con secreto compartido: quien firma y quien verifica usan la MISMA clave.
  // En producción va en un secret manager (AWS Secrets Manager / SSM), nunca en el repo.
  jwtSecret: process.env.JWT_SECRET ?? 'solo-para-el-laboratorio-cambiame',

  // 00-base: un único token de vida larga. Este número ES el problema de la rama.
  accessTokenTtlSeconds: 24 * 60 * 60,
} as const;
