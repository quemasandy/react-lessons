import type { INestApplication } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { lastValueFrom, toArray } from 'rxjs';
import type { Repository } from 'typeorm';
import type { ChatChunk, LlmProvider } from '../llm/llm-provider.js';
import { LlmProviderError } from '../llm/llm-provider.js';
import { createTestApp } from '../testing/test-app.js';
import { RunEntity } from './run.entity.js';
import type { RunEvent } from './run.types.js';
import { RunsService, buildMessages } from './runs.service.js';

// Junta todos los eventos de una corrida hasta que el stream se cierra.
const allEvents = (service: RunsService, id: string) =>
  lastValueFrom(service.stream(id).pipe(toArray()));

const tokensOf = (events: RunEvent[]) =>
  events
    .filter(
      (e): e is Extract<RunEvent, { type: 'token' }> => e.type === 'token',
    )
    .map((e) => e.data.text)
    .join('');

// Un proveedor que falla en el primer next(), como un fetch rechazado.
const failing: LlmProvider = {
  name: 'roto',
  model: 'm',
  streamChat: (): AsyncIterable<ChatChunk> => ({
    [Symbol.asyncIterator]: () => ({
      next: () =>
        Promise.reject(
          new LlmProviderError(
            'NVIDIA respondió que se superó el límite de peticiones.',
            429,
          ),
        ),
    }),
  }),
};

// Un proveedor que solo manda texto, sin informar tokens.
const withoutUsage: LlmProvider = {
  name: 'sin-uso',
  model: 'm',
  async *streamChat(): AsyncGenerator<ChatChunk> {
    yield { type: 'text', text: 'doce caracteres' };
  },
};

describe('RunsService', () => {
  let app: INestApplication;
  let service: RunsService;
  let repo: Repository<RunEntity>;

  async function setup(env = {}, provider?: LlmProvider) {
    app = await createTestApp(env, provider);
    service = app.get(RunsService);
    repo = app.get(getRepositoryToken(RunEntity));
  }

  afterEach(() => app?.close());

  it('emite start, los tokens en orden y done, y guarda la corrida', async () => {
    await setup();
    const run = await service.start('afinar-pedido', 'arregla el checkout');
    const events = await allEvents(service, run.id);

    expect(events[0]).toMatchObject({
      type: 'start',
      data: { skill: 'afinar-pedido', provider: 'fake' },
    });
    expect(tokensOf(events)).toContain('arregla el checkout');
    expect(events.at(-1)).toMatchObject({
      type: 'done',
      data: { reason: 'completed', usageEstimated: false },
    });

    const saved = await repo.findOneByOrFail({ id: run.id });
    expect(saved).toMatchObject({
      skill: 'afinar-pedido',
      input: 'arregla el checkout',
      status: 'completed',
    });
    expect(saved.output).toBe(tokensOf(events));
    expect(saved.totalTokens).toBeGreaterThan(0);
    expect(saved.durationMs).not.toBeNull();
  });

  it('aparece en el historial como "running" mientras corre', async () => {
    await setup({ FAKE_DELAY_MS: '20' });
    const run = await service.start('afinar-pedido', 'hola');
    expect((await repo.findOneByOrFail({ id: run.id })).status).toBe('running');
    service.cancel(run.id);
    await allEvents(service, run.id);
  });

  it('entrega todos los eventos aunque el cliente se conecte tarde', async () => {
    await setup();
    const run = await service.start('afinar-pedido', 'hola');
    await allEvents(service, run.id);
    const late = await allEvents(service, run.id);
    expect(late[0].type).toBe('start');
    expect(late.at(-1)?.type).toBe('done');
  });

  it('se puede cancelar a mitad de camino y guarda lo que alcanzó a llegar', async () => {
    await setup({ FAKE_DELAY_MS: '20' });
    const run = await service.start('afinar-pedido', 'hola');
    const pending = allEvents(service, run.id);
    setTimeout(() => service.cancel(run.id), 70);
    const events = await pending;
    expect(events.at(-1)).toMatchObject({
      type: 'done',
      data: { reason: 'cancelled' },
    });
    const saved = await repo.findOneByOrFail({ id: run.id });
    expect(saved.status).toBe('cancelled');
    expect(saved.output).toBe(tokensOf(events));
  });

  it('termina como "limit" cuando la respuesta llega al tope de tokens', async () => {
    await setup({ RUN_MAX_OUTPUT_TOKENS: '4' });
    const run = await service.start('afinar-pedido', 'hola');
    const events = await allEvents(service, run.id);
    expect(events.filter((e) => e.type === 'token')).toHaveLength(4);
    expect(events.at(-1)).toMatchObject({
      type: 'done',
      data: { reason: 'limit' },
    });
    expect((await repo.findOneByOrFail({ id: run.id })).status).toBe('limit');
  });

  it('estima los tokens y el costo cuando el proveedor no los informa', async () => {
    await setup(
      { PRICE_INPUT_PER_MILLION_USD: '1', PRICE_OUTPUT_PER_MILLION_USD: '2' },
      withoutUsage,
    );
    const run = await service.start('afinar-pedido', 'hola');
    const events = await allEvents(service, run.id);
    const done = events.at(-1) as Extract<RunEvent, { type: 'done' }>;
    expect(done.data.usageEstimated).toBe(true);
    // "doce caracteres" tiene 15 caracteres: unos 4 tokens de salida.
    expect(done.data.usage?.completionTokens).toBe(4);
    expect(done.data.estimatedCostUsd).toBeGreaterThan(0);
  });

  it('convierte un error del proveedor en un evento run-error y lo guarda', async () => {
    await setup({}, failing);
    const run = await service.start('afinar-pedido', 'hola');
    const events = await allEvents(service, run.id);
    expect(events.at(-1)).toEqual({
      type: 'run-error',
      data: {
        message: 'NVIDIA respondió que se superó el límite de peticiones.',
      },
    });
    expect(await repo.findOneByOrFail({ id: run.id })).toMatchObject({
      status: 'failed',
      error: 'NVIDIA respondió que se superó el límite de peticiones.',
    });
  });

  it('no deja lanzar cuando se alcanzó el tope diario de tokens', async () => {
    await setup({ DAILY_TOKEN_BUDGET: '10' });
    const first = await service.start(
      'afinar-pedido',
      'una corrida que usa más de diez tokens',
    );
    await allEvents(service, first.id);
    await expect(service.start('afinar-pedido', 'otra')).rejects.toThrow(
      /tope diario/,
    );
  });

  it('marca como interrumpidas las corridas que quedaron abiertas al arrancar', async () => {
    await setup();
    await repo.save(
      repo.create({
        id: 'vieja',
        skill: 'afinar-pedido',
        input: 'x',
        output: '',
        status: 'running',
        provider: 'fake',
        model: 'm',
        createdAt: new Date(),
      }),
    );
    await service.onModuleInit();
    expect((await repo.findOneByOrFail({ id: 'vieja' })).status).toBe(
      'interrupted',
    );
  });

  it('responde 404 para una skill o una corrida que no existe', async () => {
    await setup();
    await expect(service.start('otra', 'x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(() => service.stream('no-existe')).toThrow(NotFoundException);
  });
});

describe('buildMessages', () => {
  it('pone las instrucciones de la skill como mensaje de sistema', () => {
    const messages = buildMessages(
      { name: 's', description: 'd', instructions: 'Haz esto.' },
      'mi encargo',
    );
    expect(messages[0].role).toBe('system');
    expect(messages[0].content).toContain('Haz esto.');
    expect(messages[1]).toEqual({ role: 'user', content: 'mi encargo' });
  });
});
