// Rol: prepara una DB de test limpia antes de la suite e2e (migraciones + seed).
// Capa: tooling de tests (corre una vez, fuera de los workers de Vitest).
import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';

export default function setup() {
  const env = { ...process.env, DATABASE_URL: 'file:./test.db' };
  rmSync('./test.db', { force: true });
  execSync('npx prisma migrate deploy', { env, stdio: 'inherit' });
  execSync('npx tsx prisma/seed.ts', { env, stdio: 'inherit' });
}
