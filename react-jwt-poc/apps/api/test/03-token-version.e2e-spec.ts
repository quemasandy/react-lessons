// Rol: tests e2e de la rama 03: tokenVersion invalida al instante todos los tokens de un usuario.
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { decodePayload } from './jwt-test-utils.js';
import { createTestApp, loginFull, resetDb } from './helpers.js';

describe('03-token-version: invalidar todas las sesiones de un usuario', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const userId = async (email: string) => (await prisma.user.findUniqueOrThrow({ where: { email } })).id;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });
  beforeEach(async () => {
    await resetDb(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('el access token y el refresh token llevan la tokenVersion actual del usuario', async () => {
    const { tokenVersion } = await prisma.user.findUniqueOrThrow({ where: { email: 'operador@lab.dev' } });
    const { accessToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    expect(decodePayload(accessToken).tokenVersion).toBe(tokenVersion);
    const [row] = await prisma.refreshToken.findMany();
    expect(row.tokenVersion).toBe(tokenVersion);
  });

  it('LA DIFERENCIA CON 01/02: el admin invalida y el access token muere AL INSTANTE, sin esperar a `exp`', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().get('/api/lab/ping').set(bearer(op.accessToken)).expect(200);

    const res = await http()
      .post(`/api/admin/users/${await userId('operador@lab.dev')}/invalidate-sessions`)
      .set(bearer(admin.accessToken))
      .expect(200);
    expect(res.body.tokenVersion).toBe(decodePayload(op.accessToken).tokenVersion + 1);

    const denied = await http().get('/api/lab/ping').set(bearer(op.accessToken)).expect(401);
    expect(denied.body.code).toBe('TOKEN_VERSION_STALE');
    // Y tampoco puede renovar: su refresh token es de la versión vieja.
    const refresh = await http().post('/api/auth/refresh').send({ refreshToken: op.refreshToken }).expect(401);
    expect(refresh.body.code).toBe('REFRESH_REVOKED');
  });

  it('un solo UPDATE mata a TODOS los dispositivos del usuario', async () => {
    const laptop = await loginFull(app, 'operador@lab.dev', 'operador123');
    const phone = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/logout-all').set(bearer(laptop.accessToken)).expect(200);

    for (const device of [laptop, phone]) {
      expect((await http().get('/api/lab/ping').set(bearer(device.accessToken)).expect(401)).body.code).toBe(
        'TOKEN_VERSION_STALE',
      );
      await http().post('/api/auth/refresh').send({ refreshToken: device.refreshToken }).expect(401);
    }
  });

  it('revocación perezosa: las filas de refresh token no se tocan hasta que alguien intenta usarlas', async () => {
    const { accessToken, refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/logout-all').set(bearer(accessToken)).expect(200);

    const before = await prisma.refreshToken.findFirstOrThrow();
    expect(before.revokedAt).toBeNull(); // nadie escribió en la tabla de refresh tokens

    await http().post('/api/auth/refresh').send({ refreshToken }).expect(401);
    const after = await prisma.refreshToken.findFirstOrThrow();
    expect(after.revokedReason).toBe('TOKEN_VERSION');
  });

  it('volver a iniciar sesión funciona: el token nuevo nace con la versión nueva', async () => {
    const old = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/logout-all').set(bearer(old.accessToken)).expect(200);

    const fresh = await loginFull(app, 'operador@lab.dev', 'operador123');
    expect(decodePayload(fresh.accessToken).tokenVersion).toBe(decodePayload(old.accessToken).tokenVersion + 1);
    await http().get('/api/lab/ping').set(bearer(fresh.accessToken)).expect(200);
    await http().post('/api/auth/refresh').send({ refreshToken: fresh.refreshToken }).expect(200);
  });

  it('invalidar a un usuario no afecta a los demás', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    await loginFull(app, 'operador@lab.dev', 'operador123');
    await http()
      .post(`/api/admin/users/${await userId('operador@lab.dev')}/invalidate-sessions`)
      .set(bearer(admin.accessToken))
      .expect(200);
    await http().get('/api/lab/ping').set(bearer(admin.accessToken)).expect(200);
  });

  it('el panel de sesiones marca como STALE_VERSION las familias invalidadas que nadie usó todavía', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    await loginFull(app, 'operador@lab.dev', 'operador123');
    await http()
      .post(`/api/admin/users/${await userId('operador@lab.dev')}/invalidate-sessions`)
      .set(bearer(admin.accessToken))
      .expect(200);
    const families = (await http().get('/api/admin/sessions').set(bearer(admin.accessToken)).expect(200)).body as {
      userEmail: string;
      status: string;
    }[];
    expect(families.find((f) => f.userEmail === 'operador@lab.dev')!.status).toBe('STALE_VERSION');
    expect(families.find((f) => f.userEmail === 'admin@lab.dev')!.status).toBe('ACTIVE');
  });

  it('solo ADMIN puede invalidar sesiones ajenas', async () => {
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http()
      .post(`/api/admin/users/${await userId('admin@lab.dev')}/invalidate-sessions`)
      .set(bearer(op.accessToken))
      .expect(403);
  });
});
