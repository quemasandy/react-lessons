// Rol: tests e2e de la rama 04: corte global por fecha (iat) para TODOS los usuarios a la vez.
// Capa: tests e2e (HTTP real con supertest contra la app Nest completa).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { decodePayload } from './jwt-test-utils.js';
import { createTestApp, loginFull, nextSecond, resetDb, type Tokens } from './helpers.js';

describe('04-corte-global: invalidar los tokens de TODOS emitidos antes de una fecha', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const cut = (admin: Tokens, mode: 'REFRESH' | 'LOGIN') =>
    http().post('/api/admin/global-cutoff').set(bearer(admin.accessToken)).send({ mode });
  const refresh = (t: Tokens) => http().post('/api/auth/refresh').send({ refreshToken: t.refreshToken });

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

  it('corte "suave" (REFRESH): el access token viejo de CUALQUIER usuario recibe 401 TOKEN_ISSUED_BEFORE_CUTOFF', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    await nextSecond();

    const res = await cut(admin, 'REFRESH').expect(200);
    expect(res.body.accessTokensValidAfterIat).toBeGreaterThan(decodePayload(op.accessToken).iat);
    expect(res.body.sessionsValidAfter).toBeNull();

    for (const user of [op, admin]) {
      const denied = await http().get('/api/lab/ping').set(bearer(user.accessToken)).expect(401);
      expect(denied.body.code).toBe('TOKEN_ISSUED_BEFORE_CUTOFF');
    }
  });

  it('corte suave: el refresh token sigue sirviendo y el access token NUEVO se acepta al instante (sin bucle)', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    await nextSecond();
    await cut(admin, 'REFRESH').expect(200);

    // Inmediatamente después del corte, en el mismo segundo: si el corte tuviera milisegundos, este token
    // nuevo podría quedar "antes" del corte y el cliente refrescaría para siempre.
    const renewed = await refresh(op).expect(200);
    await http().get('/api/lab/ping').set(bearer(renewed.body.accessToken)).expect(200);
  });

  it('corte "duro" (LOGIN): además el refresh token muere → hay que volver a iniciar sesión', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    await nextSecond();
    const res = await cut(admin, 'LOGIN').expect(200);
    expect(res.body.sessionsValidAfter).not.toBeNull();

    const denied = await http().get('/api/lab/ping').set(bearer(op.accessToken)).expect(401);
    expect(denied.body.code).toBe('TOKEN_ISSUED_BEFORE_CUTOFF');
    expect((await refresh(op).expect(401)).body.code).toBe('REFRESH_REVOKED');
    // El admin que lo disparó tampoco se salva.
    expect((await refresh(admin).expect(401)).body.code).toBe('REFRESH_REVOKED');

    // Revocación perezosa, como en 03: la familia queda marcada recién cuando alguien intenta usarla.
    const rows = await prisma.refreshToken.findMany({ where: { revokedReason: 'GLOBAL_CUTOFF' } });
    expect(rows).toHaveLength(2);

    const fresh = await loginFull(app, 'operador@lab.dev', 'operador123');
    await http().get('/api/lab/ping').set(bearer(fresh.accessToken)).expect(200);
    await refresh(fresh).expect(200);
  });

  it('el chequeo del access token no consulta la DB para el corte: vive en memoria', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    await nextSecond();
    await cut(admin, 'REFRESH').expect(200);

    // Si alguien borra la fila "por detrás" (sin pasar por el servicio), el corte sigue vigente en esta
    // instancia. Es la otra cara del caché: con varias instancias hay que propagar los cambios.
    await prisma.globalSetting.deleteMany();
    await http().get('/api/lab/ping').set(bearer(admin.accessToken)).expect(401);
  });

  it('el corte solo avanza: uno "suave" posterior no deshace la fecha del corte duro', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const hard = (await cut(admin, 'LOGIN').expect(200)).body;
    await nextSecond();
    const fresh = await loginFull(app, 'admin@lab.dev', 'admin123');
    const soft = (await cut(fresh, 'REFRESH').expect(200)).body;

    expect(soft.sessionsValidAfter).toBe(hard.sessionsValidAfter);
    expect(soft.accessTokensValidAfterIat).toBeGreaterThan(hard.accessTokensValidAfterIat);
  });

  it('/auth/me expone el corte para que el Token Lab compare iat contra él', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const me = await http().get('/api/auth/me').set(bearer(admin.accessToken)).expect(200);
    expect(me.body.fromToken.iat).toBe(decodePayload(admin.accessToken).iat);
    expect(me.body.globalCutoff).toEqual({
      accessTokensValidAfter: null,
      accessTokensValidAfterIat: null,
      sessionsValidAfter: null,
    });
  });

  it('solo un ADMIN puede disparar el corte, y el cuerpo se valida', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    expect((await cut(op, 'LOGIN').expect(403)).body.code).toBe('INSUFFICIENT_ROLE');
    await http().post('/api/admin/global-cutoff').set(bearer(admin.accessToken)).send({ mode: 'TODO' }).expect(400);
    await http().get('/api/admin/global-cutoff').set(bearer(admin.accessToken)).expect(200);
  });

  it('el panel de sesiones marca como BEFORE_CUTOFF las sesiones activas anteriores al corte duro', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    await loginFull(app, 'operador@lab.dev', 'operador123');
    await nextSecond();
    await cut(admin, 'LOGIN').expect(200);
    const fresh = await loginFull(app, 'admin@lab.dev', 'admin123');

    const sessions = await http().get('/api/admin/sessions').set(bearer(fresh.accessToken)).expect(200);
    const statuses = sessions.body.map((s: { status: string }) => s.status).sort();
    expect(statuses).toEqual(['ACTIVE', 'BEFORE_CUTOFF', 'BEFORE_CUTOFF']);
  });
});
