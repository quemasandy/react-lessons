// Rol: tests e2e de la rama 02: rotación del refresh token y detección de reutilización por familia.
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, loginFull, resetDb } from './helpers.js';

describe('02-rotacion: refresh token rotativo + detección de reutilización', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const refresh = (refreshToken: string) => http().post('/api/auth/refresh').send({ refreshToken });

  beforeAll(async () => {
    app = await createTestApp();
  });
  beforeEach(async () => {
    await resetDb(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('cada refresh entrega un refresh token NUEVO de la misma familia', async () => {
    const { refreshToken: rt1 } = await loginFull(app, 'operador@lab.dev', 'operador123');
    const r2 = (await refresh(rt1).expect(200)).body;
    expect(r2.refreshToken).toBeDefined();
    expect(r2.refreshToken).not.toBe(rt1);

    const rows = await app.get(PrismaService).refreshToken.findMany({ orderBy: { id: 'asc' } });
    expect(rows).toHaveLength(2);
    expect(rows[0].familyId).toBe(rows[1].familyId);
    expect(rows[0].revokedReason).toBe('ROTATED');
    expect(rows[0].replacedById).toBe(rows[1].id);
    expect(rows[1].revokedAt).toBeNull();
  });

  it('una cadena legítima de rotaciones funciona (cada token se usa una sola vez)', async () => {
    let { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    for (let i = 0; i < 4; i++) {
      refreshToken = (await refresh(refreshToken).expect(200)).body.refreshToken;
    }
  });

  it('rotar no alarga la sesión: el hijo hereda el vencimiento del padre', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await refresh(refreshToken).expect(200);
    const [parent, child] = await app.get(PrismaService).refreshToken.findMany({ orderBy: { id: 'asc' } });
    expect(child.expiresAt.getTime()).toBe(parent.expiresAt.getTime());
  });

  it('ROBO, el atacante llega tarde: reusar un token rotado revoca toda la familia', async () => {
    const { refreshToken: stolen } = await loginFull(app, 'operador@lab.dev', 'operador123');
    // El usuario legítimo refresca: `stolen` queda rotado.
    const legit = (await refresh(stolen).expect(200)).body.refreshToken;

    // El atacante prueba el token copiado.
    expect((await refresh(stolen).expect(401)).body.code).toBe('REFRESH_REUSED');

    // Efecto colateral buscado: el token vigente del usuario legítimo también muere.
    expect((await refresh(legit).expect(401)).body.code).toBe('REFRESH_REVOKED');
    const rows = await app.get(PrismaService).refreshToken.findMany({ orderBy: { id: 'asc' } });
    expect(rows.map((r) => r.revokedReason)).toEqual(['ROTATED', 'REUSE_DETECTED']);
  });

  it('ROBO, el atacante llega primero: cuando el usuario legítimo refresca, la familia muere', async () => {
    const { refreshToken: stolen } = await loginFull(app, 'operador@lab.dev', 'operador123');
    const attackerToken = (await refresh(stolen).expect(200)).body.refreshToken;

    // El usuario legítimo aún tiene `stolen` (ya rotado por el atacante) y lo usa: reutilización.
    expect((await refresh(stolen).expect(401)).body.code).toBe('REFRESH_REUSED');
    // El atacante pierde su token: la ventana de robo se cierra en el siguiente refresh legítimo.
    expect((await refresh(attackerToken).expect(401)).body.code).toBe('REFRESH_REVOKED');
  });

  it('dos refresh SIMULTÁNEOS con el mismo token: solo uno gana (compare-and-set)', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');

    // Forzamos la carrera: cada request lee la fila y ESPERA a que la otra también la haya leído.
    // Así las dos ven el token "activo" antes de que ninguna escriba, que es el caso peligroso.
    const delegate = app.get(PrismaService).client.refreshToken;
    const originalFindUnique = delegate.findUnique.bind(delegate);
    let reads = 0;
    let releaseBoth!: () => void;
    const bothRead = new Promise<void>((resolve) => (releaseBoth = resolve));
    const spy = vi.spyOn(delegate, 'findUnique').mockImplementation((async (args: Parameters<typeof originalFindUnique>[0]) => {
      const row = await originalFindUnique(args);
      if (++reads === 2) releaseBoth();
      await bothRead;
      return row;
    }) as never);

    try {
      const results = await Promise.all([refresh(refreshToken), refresh(refreshToken)]);
      expect(reads).toBe(2);
      expect(results.map((r) => r.status).sort((a, b) => a - b)).toEqual([200, 401]);
      expect(results.find((r) => r.status === 401)!.body.code).toBe('REFRESH_REUSED');
    } finally {
      spy.mockRestore();
    }
  });

  it('la reutilización solo afecta a ESA familia: otras sesiones del usuario siguen vivas', async () => {
    const laptop = await loginFull(app, 'operador@lab.dev', 'operador123');
    const phone = await loginFull(app, 'operador@lab.dev', 'operador123');
    await refresh(laptop.refreshToken).expect(200);
    await refresh(laptop.refreshToken).expect(401); // reutilización en la familia "laptop"
    await refresh(phone.refreshToken).expect(200);
  });

  it('el logout revoca la familia, aunque se use un token ya rotado de ella', async () => {
    const { refreshToken: rt1 } = await loginFull(app, 'operador@lab.dev', 'operador123');
    const rt2 = (await refresh(rt1).expect(200)).body.refreshToken;
    await http().post('/api/auth/logout').send({ refreshToken: rt2 }).expect(204);
    expect((await refresh(rt2).expect(401)).body.code).toBe('REFRESH_REVOKED');
  });

  it('el panel de admin muestra la cadena de rotaciones de cada familia', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await refresh(refreshToken).expect(200);

    const families = (
      await http().get('/api/admin/sessions').set('Authorization', `Bearer ${admin.accessToken}`).expect(200)
    ).body as { userEmail: string; status: string; tokens: { revokedReason: string | null }[] }[];
    const op = families.find((f) => f.userEmail === 'operador@lab.dev')!;
    expect(op.status).toBe('ACTIVE');
    expect(op.tokens.map((t) => t.revokedReason)).toEqual(['ROTATED', null]);
  });
});
