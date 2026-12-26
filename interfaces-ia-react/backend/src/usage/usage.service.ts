import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, type Repository } from 'typeorm';
import type { Env } from '../config/env.js';
import { RunEntity } from '../runs/run.entity.js';
import type { Prices } from './pricing.js';
import type { UsageSummary, UsageTotals } from './usage.types.js';

// Cuántos días muestra la vista de costo.
const DAYS = 14;
// Desde qué porcentaje del tope diario se avisa.
const NEAR_BUDGET = 0.8;

// Fecha local en formato AAAA-MM-DD, para agrupar por día del usuario.
export function localDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const emptyTotals = (): UsageTotals => ({
  runs: 0,
  totalTokens: 0,
  estimatedCostUsd: 0,
});

// Suma una corrida a unos totales.
function add(totals: UsageTotals, run: RunEntity) {
  totals.runs += 1;
  totals.totalTokens += run.totalTokens ?? 0;
  // Redondeo a 6 decimales para que la suma no acumule ruido.
  totals.estimatedCostUsd =
    Math.round((totals.estimatedCostUsd + (run.estimatedCostUsd ?? 0)) * 1e6) /
    1e6;
}

// Control de costo: totales de tokens y dinero, y el tope diario.
@Injectable()
export class UsageService {
  private readonly dailyBudget: number;
  private readonly runMaxOutputTokens: number;
  readonly prices: Prices;

  constructor(
    @InjectRepository(RunEntity) private readonly runs: Repository<RunEntity>,
    config: ConfigService<Env, true>,
  ) {
    this.dailyBudget = config.get('DAILY_TOKEN_BUDGET', { infer: true });
    this.runMaxOutputTokens = config.get('RUN_MAX_OUTPUT_TOKENS', {
      infer: true,
    });
    this.prices = {
      inputPerMillionUsd: config.get('PRICE_INPUT_PER_MILLION_USD', {
        infer: true,
      }),
      outputPerMillionUsd: config.get('PRICE_OUTPUT_PER_MILLION_USD', {
        infer: true,
      }),
    };
  }

  // Resumen para la vista de costo. "now" se puede pasar en las pruebas.
  async summary(now = new Date()): Promise<UsageSummary> {
    // Medianoche de hace 13 días: con hoy, son 14 días.
    const since = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - (DAYS - 1),
    );
    // Pocas corridas por día en un panel local: se suman en memoria, sin SQL de fechas.
    const recent = await this.runs.find({
      where: { createdAt: MoreThanOrEqual(since) },
    });

    // Un casillero por día, también para los días sin corridas.
    const byDay = new Map<string, UsageTotals>();
    for (let i = 0; i < DAYS; i++) {
      byDay.set(
        localDay(
          new Date(since.getFullYear(), since.getMonth(), since.getDate() + i),
        ),
        emptyTotals(),
      );
    }
    const bySkill = new Map<string, UsageTotals>();

    for (const run of recent) {
      const day = byDay.get(localDay(run.createdAt));
      if (day) add(day, run);
      const skill = bySkill.get(run.skill) ?? emptyTotals();
      add(skill, run);
      bySkill.set(run.skill, skill);
    }

    const today = byDay.get(localDay(now)) ?? emptyTotals();
    return {
      today,
      dailyTokenBudget: this.dailyBudget,
      remainingTokens:
        this.dailyBudget > 0
          ? Math.max(0, this.dailyBudget - today.totalTokens)
          : null,
      budgetState: this.budgetState(today.totalTokens),
      runMaxOutputTokens: this.runMaxOutputTokens,
      prices: this.prices,
      byDay: [...byDay].map(([day, totals]) => ({ day, ...totals })),
      bySkill: [...bySkill]
        .map(([skill, totals]) => ({ skill, ...totals }))
        .sort((a, b) => b.totalTokens - a.totalTokens),
    };
  }

  // Antes de lanzar: si ya se usó el tope del día, responde 429 con un mensaje claro.
  async assertCanLaunch(now = new Date()): Promise<void> {
    if (this.dailyBudget === 0) return;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const today = await this.runs.find({
      select: { totalTokens: true },
      where: { createdAt: MoreThanOrEqual(start) },
    });
    const total = today.reduce((sum, run) => sum + (run.totalTokens ?? 0), 0);
    if (total >= this.dailyBudget) {
      throw new HttpException(
        `Se alcanzó el tope diario de ${this.dailyBudget} tokens. Puedes subir DAILY_TOKEN_BUDGET en backend/.env o esperar a mañana.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private budgetState(used: number): UsageSummary['budgetState'] {
    if (this.dailyBudget === 0) return 'ok';
    if (used >= this.dailyBudget) return 'over';
    return used >= this.dailyBudget * NEAR_BUDGET ? 'near' : 'ok';
  }
}
