// Rol: generar refresh tokens opacos y calcular su hash para guardarlo en la DB.
// Capa: utilidad pura (node:crypto), sin dependencias de Nest.
import { createHash, randomBytes } from 'node:crypto';

// 32 bytes aleatorios = 256 bits de entropía: imposible de adivinar por fuerza bruta.
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

// SHA-256 y no scrypt/bcrypt: con 256 bits de entropía no hay diccionario que probar, así que
// un hash rápido basta. Y al ser determinista permite buscar por índice único (WHERE tokenHash = ?).
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
