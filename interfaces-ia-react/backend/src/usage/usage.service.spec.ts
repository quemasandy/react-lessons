import type { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { RunEntity } from '../runs/run.entity.js';
import { createTestApp } from '../testing/test-app.js';
import { estimateCostUsd, estimateTokens } from './pricing.js';
import { UsageService, localDay } from './usage.service.js';

describe('pricing', () => {
  it('calcula el costo con los precios por millón de tokens', () => {
    const usage = {
      promptTokens: 1_000_000,
      completionTokens: 500_000,
      totalTokens: 1_500_000,
    };
    expect(
      estimateCostUsd(usage, {
        inputPerMillionUsd: 0.5,
        outputPerMillionUsd: 2,
      }),
    ).toBe(1.5);
  });

  it('da 0 con precios en 0, como el plan gratuito', () => {
    const usage = {
      promptTokens: 100,
      completionTokens: 100,
      totalTokens: 200,
    };
    expect(
      estimateCostUsd(usage, { inputPerMillionUsd: 0, outputPerMillionUsd: 0 }),
    ).toBe(0);
  });

  it('estima unos 4 caracteres por token', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens('abcd')).toBe(1);
    expect(estimateTokens('abcde')).toBe(2);
  });
});

describe('UsageService', () => {
  let app: INestApplication;
  let usage: UsageService;
  let repo: Repository<RunEntity>;
  const now = new Date(2026, 11, 26, 15, 0, 0);

  // Guarda una corrida terminada con la fecha y los tokens que se indiquen.
  const saveRun = (
    id: string,
    skill: string,
    createdAt: Date,
    totalTokens: number,
    cost = 0,
  ) =>
    repo.save(
      repo.create({
        id,
        skill,
        input: 'x',
        output: 'y',
        status: 'completed',
        provider: 'fake',
        model: 'm',
        totalTokens,
        estimatedCostUsd: cost,
        createdAt,
      }),
    );

  beforeEach(async () => {
    app = await createTestApp({ DAILY_TOKEN_BUDGET: '1000' });
    usage = app.get(UsageService);
    repo = app.get(getRepositoryToken(RunEntity));
  });
  afterEach(() => app.close());

  it('suma lo de hoy, por día y por skill', async () => {
    await saveRun('a', 'afinar-pedido', new Date(2026, 11, 26, 9), 300, 0.01);
    await saveRun(
      'b',
      'explicalo-simple',
      new Date(2026, 11, 26, 10),
      100,
      0.02,
    );
    await saveRun('c', 'afinar-pedido', new Date(2026, 11, 25, 10), 50);
    // Una corrida de hace más de 14 días no cuenta.
    await saveRun('d', 'afinar-pedido', new Date(2026, 10, 1), 999);

    const summary = await usage.summary(now);
    expect(summary.today).toEqual({
      runs: 2,
      totalTokens: 400,
      estimatedCostUsd: 0.03,
    });
    expect(summary.remainingTokens).toBe(600);
    expect(summary.budgetState).toBe('ok');
    expect(summary.byDay).toHaveLength(14);
    expect(summary.byDay.at(-1)).toMatchObject({
      day: '2026-12-26',
      totalTokens: 400,
    });
    expect(summary.byDay.at(-2)).toMatchObject({
      day: '2026-12-25',
      totalTokens: 50,
    });
    expect(summary.bySkill[0]).toMatchObject({
      skill: 'afinar-pedido',
      runs: 2,
      totalTokens: 350,
    });
  });

  it('avisa cuando se acerca al tope y bloquea cuando lo alcanza', async () => {
    await saveRun('a', 'afinar-pedido', new Date(2026, 11, 26, 9), 850);
    expect((await usage.summary(now)).budgetState).toBe('near');
    await expect(usage.assertCanLaunch(now)).resolves.toBeUndefined();

    await saveRun('b', 'afinar-pedido', new Date(2026, 11, 26, 10), 150);
    expect((await usage.summary(now)).budgetState).toBe('over');
    await expect(usage.assertCanLaunch(now)).rejects.toThrow(
      /tope diario de 1000 tokens/,
    );
  });

  it('agrupa por día local', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
