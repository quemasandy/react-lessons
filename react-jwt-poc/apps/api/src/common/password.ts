// Rol: hashing y verificación de contraseñas con scrypt (módulo crypto de Node).
// Capa: utilidad pura, sin dependencias de Nest. Se usa en AuthService y en el seed.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (pwd: string, salt: Buffer, keylen: number) => Promise<Buffer>;
const KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
  // Salt aleatorio por usuario: dos contraseñas iguales producen hashes distintos.
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(':');
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), KEY_LENGTH);
  // Comparación en tiempo constante: evita filtrar cuántos bytes coinciden (timing attack).
  return timingSafeEqual(expected, actual);
}
