import { NotFoundException } from '@nestjs/common';
import { lastValueFrom, toArray } from 'rxjs';
import { FakeProvider } from '../llm/fake.provider.js';
import type { ChatChunk, LlmProvider } from '../llm/llm-provider.js';
import { LlmProviderError } from '../llm/llm-provider.js';
import type { SkillsService } from '../skills/skills.service.js';
import type { RunEvent } from './run.types.js';
import { RunsService, buildMessages } from './runs.service.js';

const skill = {
  name: 'afinar-pedido',
  description: 'd',
  instructions: 'Haz esto.',
};
// Un SkillsService falso que solo conoce una skill.
const skills = {
  get: async (name: string) => {
    if (name !== skill.name) throw new NotFoundException();
    return skill;
  },
} as unknown as SkillsService;

// Junta todos los eventos de una corrida hasta que el stream se cierra.
const allEvents = (service: RunsService, id: string) =>
  lastValueFrom(service.stream(id).pipe(toArray()));

describe('RunsService', () => {
  it('emite start, los tokens en orden y done', async () => {
    const service = new RunsService(skills, new FakeProvider(0));
    const run = await service.start('afinar-pedido', 'arregla el checkout');
    const events = await allEvents(service, run.id);

    expect(events[0]).toMatchObject({
      type: 'start',
      data: { skill: 'afinar-pedido', provider: 'fake' },
    });
    const text = events
      .filter(
        (e): e is Extract<RunEvent, { type: 'token' }> => e.type === 'token',
      )
      .map((e) => e.data.text)
      .join('');
    expect(text).toContain('arregla el checkout');
    expect(events.at(-1)).toMatchObject({
      type: 'done',
      data: { reason: 'completed' },
    });
  });

  it('entrega todos los eventos aunque el cliente se conecte tarde', async () => {
    const service = new RunsService(skills, new FakeProvider(0));
    const run = await service.start('afinar-pedido', 'hola');
    // Espera a que la corrida termine antes de conectarse.
    await allEvents(service, run.id);
    const late = await allEvents(service, run.id);
    expect(late[0].type).toBe('start');
    expect(late.at(-1)?.type).toBe('done');
  });

  it('se puede cancelar a mitad de camino', async () => {
    const service = new RunsService(skills, new FakeProvider(20));
    const run = await service.start('afinar-pedido', 'hola');
    const pending = allEvents(service, run.id);
    service.cancel(run.id);
    const events = await pending;
    expect(events.at(-1)).toMatchObject({
      type: 'done',
      data: { reason: 'cancelled' },
    });
  });

  it('convierte un error del proveedor en un evento run-error', async () => {
    const failing: LlmProvider = {
      name: 'roto',
      model: 'm',
      // Un iterable que falla en el primer next(), como un fetch rechazado.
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
    const service = new RunsService(skills, failing);
    const run = await service.start('afinar-pedido', 'hola');
    const events = await allEvents(service, run.id);
    expect(events.at(-1)).toEqual({
      type: 'run-error',
      data: {
        message: 'NVIDIA respondió que se superó el límite de peticiones.',
      },
    });
  });

  it('responde 404 para una skill o una corrida que no existe', async () => {
    const service = new RunsService(skills, new FakeProvider(0));
    await expect(service.start('otra', 'x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(() => service.stream('no-existe')).toThrow(NotFoundException);
  });

  it('pone las instrucciones de la skill como mensaje de sistema', () => {
    const messages = buildMessages(skill, 'mi encargo');
    expect(messages[0].role).toBe('system');
    expect(messages[0].content).toContain('Haz esto.');
    expect(messages[1]).toEqual({ role: 'user', content: 'mi encargo' });
  });
});
