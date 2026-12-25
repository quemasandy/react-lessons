// Rol: tests e2e de la rama 07: el servidor empuja "refresca ahora" por Server-Sent Events.
// Capa: tests e2e. Aquí la app escucha en un puerto real: un stream SSE no termina, supertest no sirve.
import type { INestApplication } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { ServerEventsService } from '../src/events/server-events.service.js';
import { createTestApp, loginFull, resetDb, type Tokens } from './helpers.js';
import { openSse, type SseStream } from './sse-client.js';

describe('07-push-refresh: el servidor avisa "refresca ahora" por SSE', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let baseUrl: string;
  let streams: SseStream[] = [];
  const http = () => request(app.getHttpServer());
  const bearer = (t: Tokens) => ({ Authorization: `Bearer ${t.accessToken}` });
  const userId = async (email: string) => (await prisma.user.findUniqueOrThrow({ where: { email } })).id;
  const open = async (tokens?: Tokens) => {
    const s = await openSse(baseUrl, tokens?.accessToken);
    streams.push(s);
    return s;
  };

  beforeAll(async () => {
    app = await createTestApp();
    await app.listen(0);
    baseUrl = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
    prisma = app.get(PrismaService);
  });
  beforeEach(async () => {
    await resetDb(app);
  });
  afterEach(() => {
    for (const s of streams) s.close();
    streams = [];
  });
  afterAll(async () => {
    await app.close();
  });

  it('el canal exige un access token válido, como cualquier endpoint', async () => {
    expect((await open()).status).toBe(401);
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    const stream = await open(op);
    expect(stream.status).toBe(200);
    const hello = await stream.next('hello');
    expect(hello.data.userId).toBe(await userId('operador@lab.dev'));
  });

  it('LA DIFERENCIA CON 01-06: al cambiar el rol, el servidor avisa al instante (no hay que esperar ≤ 1 min)', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    const opStream = await open(op);
    const adminStream = await open(admin);
    await Promise.all([opStream.next('hello'), adminStream.next('hello')]);

    await http()
      .patch(`/api/admin/users/${await userId('operador@lab.dev')}/role`)
      .set(bearer(admin))
      .send({ role: 'ADMIN' })
      .expect(200);

    const event = await opStream.next('refresh');
    expect(event.data).toMatchObject({ reason: 'ROLE_CHANGED', maxDelayMs: 0 });
    // El evento no trae el rol: el cliente lo obtiene refrescando. Y el refresh, en efecto, ya trae ADMIN.
    const renewed = await http().post('/api/auth/refresh').send({ refreshToken: op.refreshToken }).expect(200);
    expect(renewed.body.claims.role).toBe('ADMIN');
    // Solo se avisa al afectado.
    expect(adminStream.received.filter((e) => e.type === 'refresh')).toHaveLength(0);
  });

  it('invalidar sesiones avisa a TODOS los dispositivos del usuario', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const laptop = await open(await loginFull(app, 'operador@lab.dev', 'operador123'));
    const phone = await open(await loginFull(app, 'operador@lab.dev', 'operador123'));
    await Promise.all([laptop.next('hello'), phone.next('hello')]);

    await http().post(`/api/admin/users/${await userId('operador@lab.dev')}/invalidate-sessions`).set(bearer(admin)).expect(200);
    for (const device of [laptop, phone]) expect((await device.next('refresh')).data.reason).toBe('TOKEN_VERSION');
  });

  it('revocar una sesión avisa al usuario; solo la sesión revocada falla al refrescar', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const revoked = await loginFull(app, 'operador@lab.dev', 'operador123');
    const other = await loginFull(app, 'operador@lab.dev', 'operador123');
    const stream = await open(other);
    await stream.next('hello');

    const row = await prisma.refreshToken.findFirstOrThrow({ orderBy: { id: 'asc' }, where: { user: { email: 'operador@lab.dev' } } });
    await http().post(`/api/admin/sessions/${row.familyId}/revoke`).set(bearer(admin)).expect(204);

    expect((await stream.next('refresh')).data.reason).toBe('SESSION_REVOKED');
    await http().post('/api/auth/refresh').send({ refreshToken: other.refreshToken }).expect(200);
    await http().post('/api/auth/refresh').send({ refreshToken: revoked.refreshToken }).expect(401);
  });

  it('el corte global avisa a todos, con jitter para que no refresquen en el mismo milisegundo', async () => {
    const admin = await loginFull(app, 'admin@lab.dev', 'admin123');
    const streamsBoth = [await open(admin), await open(await loginFull(app, 'operador@lab.dev', 'operador123'))];
    await Promise.all(streamsBoth.map((s) => s.next('hello')));

    await http().post('/api/admin/global-cutoff').set(bearer(admin)).send({ mode: 'REFRESH' }).expect(200);
    for (const s of streamsBoth) {
      const event = await s.next('refresh');
      expect(event.data.reason).toBe('GLOBAL_CUTOFF');
      expect(event.data.maxDelayMs).toBeGreaterThan(0);
    }
  });

  it('revocar el propio access token (05) avisa para obtener otro; el logout no avisa a nadie', async () => {
    const op = await loginFull(app, 'operador@lab.dev', 'operador123');
    const stream = await open(op);
    await stream.next('hello');
    const other = await loginFull(app, 'operador@lab.dev', 'operador123');

    await http().post('/api/auth/logout').send({ refreshToken: other.refreshToken, accessToken: other.accessToken }).expect(204);
    await http().post('/api/auth/revoke').send({ token: op.accessToken }).expect(200);
    expect((await stream.next('refresh')).data.reason).toBe('ACCESS_TOKEN_REVOKED');
    expect(stream.received.filter((e) => e.type === 'refresh')).toHaveLength(1);
  });

  it('el canal se cierra cuando vence el access token que lo abrió', async () => {
    const op = await prisma.user.findUniqueOrThrow({ where: { email: 'operador@lab.dev' } });
    const shortLived = await app.get(JwtService).signAsync(
      { sub: String(op.id), email: op.email, role: op.role, tokenVersion: op.tokenVersion, jti: crypto.randomUUID() },
      { expiresIn: 2 },
    );
    const stream = await open({ accessToken: shortLived, refreshToken: '' });
    const hello = await stream.next('hello');
    expect(new Date(hello.data.closesAt).getTime()).toBeLessThanOrEqual(Date.now() + 2000);

    const t0 = Date.now();
    await stream.ended;
    expect(Date.now() - t0).toBeLessThan(3000);
  });

  it('al desconectarse, la conexión sale del registro (no quedan "fantasmas")', async () => {
    const hub = app.get(ServerEventsService);
    const stream = await open(await loginFull(app, 'operador@lab.dev', 'operador123'));
    await stream.next('hello');
    expect(hub.stats().total).toBe(1);
    stream.close();
    await new Promise((r) => setTimeout(r, 200));
    expect(hub.stats().total).toBe(0);
  });
});
