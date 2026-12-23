// Rol: tests e2e de la rama 06: tokens en cookies httpOnly, renovación por Set-Cookie y protección CSRF.
// Capa: tests e2e. `request.agent` guarda y reenvía cookies como un navegador (respetando Path).
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Response } from 'supertest';
import { config } from '../src/config.js';
import { createTestApp, loginFull, resetDb } from './helpers.js';

// Lee los Set-Cookie de una respuesta: { access_token: { value, attrs: { path, httponly, ... } } }.
function setCookies(res: Response) {
  const raw = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  return Object.fromEntries(
    raw.map((line) => {
      const [pair, ...attrParts] = line.split(';').map((p) => p.trim());
      const [name, ...value] = pair.split('=');
      const attrs = Object.fromEntries(
        attrParts.map((a) => {
          const [k, ...v] = a.split('=');
          return [k.toLowerCase(), v.join('=') || true];
        }),
      );
      return [name, { value: value.join('='), attrs }];
    }),
  );
}

const isCleared = (c: { value: string; attrs: Record<string, unknown> }) =>
  c.value === '' && new Date(String(c.attrs.expires)).getTime() < Date.now();

describe('06-cookies-httponly: tokens en cookies, CSRF y renovación por Set-Cookie', () => {
  let app: INestApplication;
  const credentials = { email: 'operador@lab.dev', password: 'operador123' };

  // Un "navegador": hace login y devuelve el agente (con su jar de cookies) y el valor de csrf_token.
  async function browserLogin() {
    const browser = request.agent(app.getHttpServer());
    const res = await browser.post('/api/auth/login').send(credentials).expect(200);
    const cookies = setCookies(res);
    return { browser, res, cookies, csrf: cookies.csrf_token.value };
  }

  beforeAll(async () => {
    app = await createTestApp();
  });
  beforeEach(async () => {
    await resetDb(app);
  });
  afterAll(async () => {
    await app.close();
  });

  it('el login entrega los tokens en cookies httpOnly y el body NO los incluye', async () => {
    const { res, cookies } = await browserLogin();
    expect(res.body.accessToken).toBeUndefined();
    expect(res.body.refreshToken).toBeUndefined();
    expect(res.body).toMatchObject({ tokenTransport: 'cookie', claims: { email: 'operador@lab.dev' } });

    const { access_token: access, refresh_token: refresh, csrf_token: csrf } = cookies;
    expect(access.attrs).toMatchObject({ httponly: true, samesite: 'Strict', path: '/api' });
    expect(Number(access.attrs['max-age'])).toBeCloseTo(config.accessTokenTtlSeconds, -1);
    // El refresh token solo viaja a /api/auth/*, no en cada request a la API.
    expect(refresh.attrs).toMatchObject({ httponly: true, samesite: 'Strict', path: '/api/auth' });
    // La de CSRF es legible por JS a propósito (double-submit).
    expect(csrf.attrs.httponly).toBeUndefined();
    expect(csrf.attrs.path).toBe('/');
  });

  it('el navegador se autentica solo con las cookies, sin header Authorization', async () => {
    const { browser } = await browserLogin();
    await browser.get('/api/lab/ping').expect(200);
    const me = await browser.get('/api/auth/me').expect(200);
    expect(me.body.fromToken.email).toBe('operador@lab.dev');
  });

  it('CSRF: con cookies, un POST sin el header X-CSRF-Token correcto recibe 403', async () => {
    const { browser, csrf } = await browserLogin();
    const missing = await browser.post('/api/auth/logout-all').expect(403);
    expect(missing.body.code).toBe('CSRF_INVALID');
    await browser.post('/api/auth/logout-all').set('X-CSRF-Token', 'adivinado').expect(403);

    await browser.post('/api/auth/logout-all').set('X-CSRF-Token', csrf).expect(200);
  });

  it('CSRF no aplica a clientes con Bearer: el navegador nunca agrega ese header por su cuenta', async () => {
    const { accessToken } = await loginFull(app, credentials.email, credentials.password);
    await request(app.getHttpServer()).post('/api/auth/logout-all').set('Authorization', `Bearer ${accessToken}`).expect(200);
  });

  it('el SERVIDOR renueva por Set-Cookie: tokens nuevos en cookies, nunca en el body (aunque se pidan)', async () => {
    const { browser, cookies, csrf } = await browserLogin();
    const res = await browser.post('/api/auth/refresh').set('X-CSRF-Token', csrf).set('X-Token-Transport', 'body').expect(200);

    expect(res.body.accessToken).toBeUndefined();
    expect(res.body.refreshToken).toBeUndefined();
    const renewed = setCookies(res);
    expect(renewed.access_token.value).not.toBe(cookies.access_token.value);
    expect(renewed.refresh_token.value).not.toBe(cookies.refresh_token.value);
    expect(renewed.csrf_token.value).not.toBe(csrf); // el token CSRF también rota
    await browser.get('/api/lab/ping').expect(200);
  });

  it('la rotación sigue funcionando: reusar la cookie de refresh vieja revoca la familia y borra las cookies', async () => {
    const { browser, cookies, csrf } = await browserLogin();
    await browser.post('/api/auth/refresh').set('X-CSRF-Token', csrf).expect(200);

    // Alguien que copió las cookies viejas (malware, una máquina compartida) intenta usarlas.
    const replay = await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .set('Cookie', [`refresh_token=${cookies.refresh_token.value}`, `csrf_token=${csrf}`])
      .set('X-CSRF-Token', csrf)
      .expect(401);
    expect(replay.body.code).toBe('REFRESH_REUSED');
    const cleared = setCookies(replay);
    expect(isCleared(cleared.access_token) && isCleared(cleared.refresh_token)).toBe(true);
  });

  it('logout: revoca refresh y access token (05) y borra las tres cookies', async () => {
    const { browser, cookies, csrf } = await browserLogin();
    const res = await browser.post('/api/auth/logout').set('X-CSRF-Token', csrf).expect(204);
    const cleared = setCookies(res);
    expect(['access_token', 'refresh_token', 'csrf_token'].every((n) => isCleared(cleared[n]))).toBe(true);

    // Aunque alguien haya copiado los valores, ya no sirven.
    const stolenAccess = await request(app.getHttpServer())
      .get('/api/lab/ping')
      .set('Authorization', `Bearer ${cookies.access_token.value}`)
      .expect(401);
    expect(stolenAccess.body.code).toBe('TOKEN_REVOKED');
    await request(app.getHttpServer()).post('/api/auth/refresh').send({ refreshToken: cookies.refresh_token.value }).expect(401);
  });

  it('refresh sin cookie ni body → 401 REFRESH_INVALID', async () => {
    const res = await request(app.getHttpServer()).post('/api/auth/refresh').expect(401);
    expect(res.body.code).toBe('REFRESH_INVALID');
  });

  it('el login no exige CSRF (todavía no hay sesión), aunque el navegador ya tenga cookies', async () => {
    const { browser } = await browserLogin();
    await browser.post('/api/auth/login').send(credentials).expect(200);
  });
});
