// Rol: tests e2e de la rama 01: access token corto + refresh token hasheado que relee permisos de la DB.
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { sha256 } from '../src/common/token-crypto.js';
import { config } from '../src/config.js';
import { createTestApp, expiredAccessToken, loginFull, resetDb } from './helpers.js';

describe('01-refresh-basico: access corto + refresh token en DB', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    app = await createTestApp();
  });
  beforeEach(async () => {
    await resetDb(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('el login entrega un access token de 1 minuto y un refresh token opaco', async () => {
    const res = await http().post('/api/auth/login').send({ email: 'admin@lab.dev', password: 'admin123' }).expect(200);
    expect(res.body.expiresIn).toBe(config.accessTokenTtlSeconds);
    expect(config.accessTokenTtlSeconds).toBe(60);
    // Opaco: no es un JWT (no tiene puntos), no contiene información.
    expect(res.body.refreshToken).not.toContain('.');
  });

  it('en la DB solo se guarda el hash del refresh token', async () => {
    const { refreshToken } = await loginFull(app, 'admin@lab.dev', 'admin123');
    const rows = await app.get(PrismaService).refreshToken.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0].tokenHash).toBe(sha256(refreshToken));
    expect(rows[0].tokenHash).not.toBe(refreshToken);
  });

  it('un access token vencido devuelve 401 TOKEN_EXPIRED (la señal para refrescar)', async () => {
    const token = expiredAccessToken({ sub: '1', email: 'admin@lab.dev', role: 'ADMIN' });
    const res = await http().get('/api/lab/ping').set(bearer(token)).expect(401);
    expect(res.body.code).toBe('TOKEN_EXPIRED');
  });

  it('LA SOLUCIÓN: al refrescar, el rol se lee de la DB y no del token viejo', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    await http().get('/api/lab/admin-report').set(bearer(admin.accessToken)).expect(200);

    const users = (await http().get('/api/admin/users').set(bearer(admin.accessToken)).expect(200)).body as {
      id: number;
      email: string;
    }[];
    const adminId = users.find((u) => u.email === 'admin@lab.dev')!.id;
    await http().patch(`/api/admin/users/${adminId}/role`).set(bearer(admin.accessToken)).send({ role: 'OPERATOR' }).expect(200);

    const refreshed = await http().post('/api/auth/refresh').send({ refreshToken: admin.refreshToken }).expect(200);
    const res = await http().get('/api/lab/admin-report').set(bearer(refreshed.body.accessToken)).expect(403);
    expect(res.body.code).toBe('INSUFFICIENT_ROLE');
  });

  it('/auth/refresh no exige access token (se usa justo cuando ya expiró)', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/refresh').send({ refreshToken }).expect(200);
  });

  it('un refresh token inventado devuelve 401 REFRESH_INVALID', async () => {
    const res = await http().post('/api/auth/refresh').send({ refreshToken: 'no-existe' }).expect(401);
    expect(res.body.code).toBe('REFRESH_INVALID');
  });

  it('un refresh token vencido devuelve 401 REFRESH_EXPIRED', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await app.get(PrismaService).refreshToken.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const res = await http().post('/api/auth/refresh').send({ refreshToken }).expect(401);
    expect(res.body.code).toBe('REFRESH_EXPIRED');
  });

  it('el logout revoca el refresh token: ya no sirve para renovar', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().post('/api/auth/logout').send({ refreshToken }).expect(204);
    const res = await http().post('/api/auth/refresh').send({ refreshToken }).expect(401);
    expect(res.body.code).toBe('REFRESH_REVOKED');
  });

  it('un admin puede revocar la sesión de otro usuario', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const operador = await loginFull(app, 'operador@lab.dev', 'operador123');

    const sessions = (await http().get('/api/admin/sessions').set(bearer(admin.accessToken)).expect(200)).body as {
      id: number;
      userEmail: string;
    }[];
    const target = sessions.find((s) => s.userEmail === 'operador@lab.dev')!;
    await http().post(`/api/admin/sessions/${target.id}/revoke`).set(bearer(admin.accessToken)).expect(204);

    // Su access token sigue valiendo hasta `exp`: la revocación aplica en el próximo refresh.
    await http().get('/api/lab/ping').set(bearer(operador.accessToken)).expect(200);
    await http().post('/api/auth/refresh').send({ refreshToken: operador.refreshToken }).expect(401);
  });

  it('LIMITACIÓN (la arregla 02): el mismo refresh token se puede usar muchas veces', async () => {
    const { refreshToken } = await loginFull(app, 'operador@lab.dev', 'operador123');
    for (let i = 0; i < 3; i++) {
      await http().post('/api/auth/refresh').send({ refreshToken }).expect(200);
    }
  });
});
