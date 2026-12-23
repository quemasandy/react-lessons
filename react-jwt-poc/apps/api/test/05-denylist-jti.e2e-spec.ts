// Rol: tests e2e de la rama 05: revocar UN access token por su jti (denylist) hasta que expire.
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { AccessTokenDenylistService } from '../src/auth/access-token-denylist.service.js';
import { config } from '../src/config.js';
import { decodePayload } from './jwt-test-utils.js';
import { createTestApp, expiredAccessToken, loginFull, resetDb } from './helpers.js';

describe('05-denylist-jti: revocar un access token concreto', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const ping = (t: string) => http().get('/api/lab/ping').set(bearer(t));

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

  it('cada access token lleva un jti único (UUID)', async () => {
    const a = await loginFull(app, 'operador@lab.dev', 'operador123');
    const b = await loginFull(app, 'operador@lab.dev', 'operador123');
    const [jtiA, jtiB] = [decodePayload(a.accessToken).jti, decodePayload(b.accessToken).jti];
    expect(jtiA).toMatch(/^[0-9a-f-]{36}$/);
    expect(jtiA).not.toBe(jtiB);
  });

  it('LA DIFERENCIA CON 01-04: el logout mata el access token AL INSTANTE', async () => {
    const { accessToken, refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await ping(accessToken).expect(200);
    await http().post('/api/auth/logout').send({ refreshToken, accessToken }).expect(204);

    expect((await ping(accessToken).expect(401)).body.code).toBe('TOKEN_REVOKED');
    // La fila vive exactamente hasta el `exp` del token: ni un segundo más hace falta.
    const row = await prisma.revokedAccessToken.findUniqueOrThrow({ where: { jti: decodePayload(accessToken).jti } });
    expect(row.expiresAt.getTime()).toBe(decodePayload(accessToken).exp * 1000);
    expect(row.reason).toBe('LOGOUT');
  });

  it('token robado: revocar ESE jti deja fuera al atacante, pero el dueño refresca y sigue', async () => {
    const victim = await loginFull(app, 'operador@lab.dev', 'operador123');
    const stolen = victim.accessToken; // el atacante solo tiene el access token
    await ping(stolen).expect(200);

    const res = await http().post('/api/auth/revoke').send({ token: stolen }).expect(200);
    expect(res.body).toEqual({ revoked: true });
    expect((await ping(stolen).expect(401)).body.code).toBe('TOKEN_REVOKED');

    // La sesión no se tocó: el dueño obtiene un access token nuevo (con otro jti) y sigue trabajando.
    const renewed = await http().post('/api/auth/refresh').send({ refreshToken: victim.refreshToken }).expect(200);
    expect(decodePayload(renewed.body.accessToken).jti).not.toBe(decodePayload(stolen).jti);
    await ping(renewed.body.accessToken).expect(200);
  });

  it('granularidad: revocar un token no afecta a los otros del mismo usuario', async () => {
    const laptop = await loginFull(app, 'operador@lab.dev', 'operador123');
    const phone = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/revoke').send({ token: laptop.accessToken }).expect(200);
    await ping(laptop.accessToken).expect(401);
    await ping(phone.accessToken).expect(200);
  });

  it('revocar un token vencido o con firma falsa responde 200 pero no guarda nada', async () => {
    const { accessToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    const forged = `${accessToken.slice(0, -4)}AAAA`;
    const expired = expiredAccessToken({ sub: '2', email: 'operador@lab.dev', role: 'OPERATOR', jti: crypto.randomUUID() });

    for (const token of [forged, expired, 'no-es-un-jwt']) {
      expect((await http().post('/api/auth/revoke').send({ token }).expect(200)).body).toEqual({ revoked: false });
    }
    expect(await prisma.revokedAccessToken.count()).toBe(0);
  });

  it('el admin revoca solo con el jti; la fila dura el TTL máximo de un access token', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    const { jti } = decodePayload(op.accessToken);

    const before = Date.now();
    const res = await http().post('/api/admin/access-tokens/revoke').set(bearer(admin.accessToken)).send({ jti }).expect(200);
    const ttlMs = new Date(res.body.expiresAt).getTime() - before;
    expect(ttlMs).toBeGreaterThanOrEqual(config.accessTokenTtlSeconds * 1000 - 50);
    expect(ttlMs).toBeLessThanOrEqual(config.accessTokenTtlSeconds * 1000 + 1000);

    expect((await ping(op.accessToken).expect(401)).body.code).toBe('TOKEN_REVOKED');
    const list = await http().get('/api/admin/access-tokens/revoked').set(bearer(admin.accessToken)).expect(200);
    expect(list.body.entries).toEqual([expect.objectContaining({ jti, reason: 'ADMIN', userEmail: null })]);
  });

  it('solo un ADMIN revoca por jti, y el jti debe ser un UUID', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    const body = { jti: decodePayload(admin.accessToken).jti };
    expect((await http().post('/api/admin/access-tokens/revoke').set(bearer(op.accessToken)).send(body).expect(403)).body.code).toBe(
      'INSUFFICIENT_ROLE',
    );
    await http().post('/api/admin/access-tokens/revoke').set(bearer(admin.accessToken)).send({ jti: 'x' }).expect(400);
  });

  it('la limpieza borra solo los jti cuyo token ya expiró', async () => {
    const { accessToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/revoke').send({ token: accessToken }).expect(200);
    await prisma.revokedAccessToken.create({
      data: { jti: crypto.randomUUID(), expiresAt: new Date(Date.now() - 1000), reason: 'SELF' },
    });

    expect(await app.get(AccessTokenDenylistService).purgeExpired()).toBe(1);
    const left = await prisma.revokedAccessToken.findMany();
    expect(left.map((r) => r.jti)).toEqual([decodePayload(accessToken).jti]);
    await ping(accessToken).expect(401); // la revocación vigente sigue en pie
  });
});
