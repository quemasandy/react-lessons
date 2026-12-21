// Rol: script de seed. Crea los 2 usuarios del laboratorio (admin y operador).
// Capa: herramienta de desarrollo; se ejecuta con `npm run db:seed` (o db:reset).
import { createPrismaClient } from '../src/prisma/prisma-client.factory.js';
import { hashPassword } from '../src/common/password.js';

const prisma = createPrismaClient();

const users = [
  { email: 'admin@lab.dev', password: 'admin123', role: 'ADMIN' },
  { email: 'operador@lab.dev', password: 'operador123', role: 'OPERATOR' },
];

for (const u of users) {
  const passwordHash = await hashPassword(u.password);
  // upsert hace el seed idempotente: también "repara" el rol si lo cambiaste en el lab.
  // tokenVersion NO se toca a propósito: volver a 0 haría válidos otra vez los tokens ya invalidados.
  await prisma.user.upsert({
    where: { email: u.email },
    update: { passwordHash, role: u.role },
    create: { email: u.email, passwordHash, role: u.role },
  });
  console.log(`  ✓ ${u.role.padEnd(8)} ${u.email} / ${u.password}`);
}

await prisma.$disconnect();
