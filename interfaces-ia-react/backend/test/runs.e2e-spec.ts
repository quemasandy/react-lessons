import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

// Prueba de punta a punta del backend con el proveedor de prueba:
// lanza una skill de ejemplo y lee el stream SSE completo.
describe('Corridas (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Fuerza el proveedor de prueba y sin pausas, aunque haya un .env con clave.
    process.env.LLM_PROVIDER = 'fake';
    process.env.FAKE_DELAY_MS = '0';
    process.env.PSTACK_SKILLS_DIR = 'skills-de-ejemplo';
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(() => app.close());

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

  it('POST /api/runs y luego el stream SSE entregan la respuesta completa', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: 'quiero arreglar el checkout' })
      .expect(201);
    expect(created.body).toMatchObject({
      skill: 'afinar-pedido',
      provider: 'fake',
    });

    const stream = await request(app.getHttpServer())
      .get(`/api/runs/${created.body.id}/stream`)
      .buffer(true)
      .parse((res, done) => {
        let text = '';
        res.on('data', (chunk: Buffer) => (text += chunk.toString()));
        res.on('end', () => done(null, text));
      })
      .expect(200);

    expect(stream.headers['content-type']).toContain('text/event-stream');
    const body = stream.body as string;
    // Los eventos llegan en orden: start, varios token y done.
    expect(body.indexOf('event: start')).toBeLessThan(
      body.indexOf('event: token'),
    );
    expect(body.lastIndexOf('event: token')).toBeLessThan(
      body.indexOf('event: done'),
    );
    expect(body).toContain('quiero');
  });

  it('POST /api/runs valida el cuerpo', async () => {
    await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'afinar-pedido', input: '  ' })
      .expect(400);
  });

  it('POST /api/runs responde 404 para una skill desconocida', async () => {
    await request(app.getHttpServer())
      .post('/api/runs')
      .send({ skill: 'no-existe', input: 'x' })
      .expect(404);
  });
});
