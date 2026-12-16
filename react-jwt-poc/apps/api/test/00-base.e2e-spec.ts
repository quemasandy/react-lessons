// Rol: test e2e que DEMUESTRA el problema de 00-base (y verifica lo básico del login).
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, login } from './helpers.js';

describe('00-base: un solo access token de larga vida', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('rechaza credenciales inválidas', async () => {
    const res = await http().post('/api/auth/login').send({ email: 'admin@lab.dev', password: 'mala' }).expect(401);
    expect(res.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('rechaza requests sin token y con firma alterada', async () => {
    expect((await http().get('/api/lab/ping').expect(401)).body.code).toBe('NO_TOKEN');
    const token = await login(app, 'operador@lab.dev', 'operador123');
    const tampered = token.slice(0, -2) + (token.endsWith('A') ? 'BB' : 'AA');
    expect((await http().get('/api/lab/ping').set('Authorization', `Bearer ${tampered}`).expect(401)).body.code).toBe(
      'TOKEN_INVALID',
    );
  });

  it('el operador no puede ver el reporte de admin', async () => {
    const token = await login(app, 'operador@lab.dev', 'operador123');
    const res = await http().get('/api/lab/admin-report').set('Authorization', `Bearer ${token}`).expect(403);
    expect(res.body.code).toBe('INSUFFICIENT_ROLE');
  });

  it('EL PROBLEMA: tras degradar al admin en la DB, su token viejo sigue siendo ADMIN', async () => {
    const adminToken = await login(app, 'admin@lab.dev', 'admin123');
    const auth = { Authorization: `Bearer ${adminToken}` };

    await http().get('/api/lab/admin-report').set(auth).expect(200);

    const users = (await http().get('/api/admin/users').set(auth).expect(200)).body as { id: number; email: string }[];
    const adminId = users.find((u) => u.email === 'admin@lab.dev')!.id;
    await http().patch(`/api/admin/users/${adminId}/role`).set(auth).send({ role: 'OPERATOR' }).expect(200);

    const me = (await http().get('/api/auth/me').set(auth).expect(200)).body;
    expect(me.fromDatabase.role).toBe('OPERATOR');
    expect(me.fromToken.role).toBe('ADMIN');
    expect(me.inSync).toBe(false);

    // La DB dice OPERATOR, pero el guard solo mira el token: sigue entrando. Esto es lo que arreglaremos.
    await http().get('/api/lab/admin-report').set(auth).expect(200);

    // Un login nuevo sí refleja el rol actual.
    const fresh = await login(app, 'admin@lab.dev', 'admin123');
    await http().get('/api/lab/admin-report').set('Authorization', `Bearer ${fresh}`).expect(403);
  });
});
