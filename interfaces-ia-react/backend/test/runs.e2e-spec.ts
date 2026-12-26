import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from '../src/testing/test-app.js';

// Lee un stream SSE completo como texto.
const readStream = (app: INestApplication, id: string) =>
  request(app.getHttpServer())
    .get(`/api/runs/${id}/stream`)
    .buffer(true)
    .parse((res, done) => {
      let text = '';
      res.on('data', (chunk: Buffer) => (text += chunk.toString()));
      res.on('end', () => done(null, text));
    });

// Pruebas de punta a punta del backend con el proveedor de prueba y SQLite en memoria.
describe('Panel (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });
  afterEach(() => app.close());

  it('GET /api/skills lista las skills de ejemplo', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/skills')
      .expect(200);
    expect(res.body.map((s: { name: string }) => s.name)).toEqual([
      'afinar-pedido',
      'en-tus-palabras',
      'explicalo-simple',
    ]);
  });

  it('lanza una skill, lee el stream y la encuentra en el historial', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: 'quiero arreglar el checkout' })
      .expect(201);
    expect(created.body).toMatchObject({
      skill: 'afinar-pedido',
      provider: 'fake',
    });

    const stream = await readStream(app, created.body.id).expect(200);
    expect(stream.headers['content-type']).toContain('text/event-stream');
    const body = stream.body as string;
    expect(body.indexOf('event: start')).toBeLessThan(
      body.indexOf('event: token'),
    );
    expect(body.lastIndexOf('event: token')).toBeLessThan(
      body.indexOf('event: done'),
    );

    const page = await request(app.getHttpServer())
      .get('/api/runs')
      .expect(200);
    expect(page.body.total).toBe(1);
    expect(page.body.items[0]).toMatchObject({
      id: created.body.id,
      skill: 'afinar-pedido',
      status: 'completed',
      inputPreview: 'quiero arreglar el checkout',
    });

    const detail = await request(app.getHttpServer())
      .get(`/api/runs/${created.body.id}`)
      .expect(200);
    expect(detail.body.output).toContain('quiero arreglar el checkout');
    expect(detail.body.totalTokens).toBeGreaterThan(0);

    const usage = await request(app.getHttpServer())
      .get('/api/usage')
      .expect(200);
    expect(usage.body.today.runs).toBe(1);
    expect(usage.body.bySkill[0].skill).toBe('afinar-pedido');
  });

  it('pagina el historial de la más nueva a la más vieja', async () => {
    for (const input of ['primera', 'segunda', 'tercera']) {
      const res = await request(app.getHttpServer())
        .post('/api/runs')
        .send({ skill: 'afinar-pedido', input });
      await readStream(app, res.body.id);
    }
    const page = await request(app.getHttpServer())
      .get('/api/runs?limit=2&offset=0')
      .expect(200);
    expect(page.body.total).toBe(3);
    expect(
      page.body.items.map((r: { inputPreview: string }) => r.inputPreview),
    ).toEqual(['tercera', 'segunda']);
    await request(app.getHttpServer()).get('/api/runs?limit=0').expect(400);
  });

  it('GET /api/runs/:id responde 404 para una corrida desconocida', async () => {
    await request(app.getHttpServer()).get('/api/runs/no-existe').expect(404);
  });

  it('POST /api/runs valida el cuerpo y la skill', async () => {
    await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: '  ' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'no-existe', input: 'x' })
      .expect(404);
  });

  it('GET /api/audit-logs lista la bitácora de ejemplo con la fila sin evidencia', async () => {
    const list = await request(app.getHttpServer())
      .get('/api/audit-logs')
      .expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]).toMatchObject({
      project: 'bitacoras-de-ejemplo',
      file: 'decisions.tsv',
      missingEvidence: 1,
    });
    const log = await request(app.getHttpServer())
      .get(`/api/audit-logs/${list.body[0].id}`)
      .expect(200);
    expect(
      log.body.entries.filter(
        (e: { missingEvidence: boolean }) => e.missingEvidence,
      ),
    ).toHaveLength(1);
  });
});

describe('Límites (e2e)', () => {
  let app: INestApplication;
  afterEach(() => app.close());

  it('responde 429 cuando se lanzan demasiadas corridas por minuto', async () => {
    app = await createTestApp({ RUNS_PER_MINUTE: '2' });
    const send = () =>
      request(app.getHttpServer())
        .post('/api/runs')
        .send({ skill: 'afinar-pedido', input: 'x' });
    await send().expect(201);
    await send().expect(201);
    const third = await send().expect(429);
    expect(third.body.message).toMatch(/demasiadas corridas/);
  });

  it('responde 429 con el tope diario alcanzado', async () => {
    app = await createTestApp({ DAILY_TOKEN_BUDGET: '5' });
    const first = await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: 'algo que gasta tokens' })
      .expect(201);
    await readStream(app, first.body.id);
    const res = await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: 'x' })
      .expect(429);
    expect(res.body.message).toMatch(/tope diario/);
    const usage = await request(app.getHttpServer())
      .get('/api/usage')
      .expect(200);
    expect(usage.body.budgetState).toBe('over');
  });
});
