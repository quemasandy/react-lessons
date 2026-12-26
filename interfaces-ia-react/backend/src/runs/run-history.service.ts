import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { RunEntity } from './run.entity.js';
import type { RunPage, RunSummary } from './run.types.js';

// Largo del resumen del encargo que se muestra en la lista.
const PREVIEW_LENGTH = 120;

// Consultas del historial de corridas guardado en SQLite.
@Injectable()
export class RunHistoryService {
  constructor(
    @InjectRepository(RunEntity) private readonly runs: Repository<RunEntity>,
  ) {}

  // Una página del historial, de la más nueva a la más vieja.
  async list(limit: number, offset: number): Promise<RunPage> {
    const [rows, total] = await this.runs.findAndCount({
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { items: rows.map(toSummary), total };
  }

  // Una corrida completa, con su encargo y su respuesta.
  async get(id: string): Promise<RunEntity> {
    const run = await this.runs.findOneBy({ id });
    if (!run)
      throw new NotFoundException('No existe esa corrida en el historial');
    return run;
  }
}

function toSummary(run: RunEntity): RunSummary {
  const input = run.input.replace(/\s+/g, ' ').trim();
  return {
    id: run.id,
    skill: run.skill,
    status: run.status,
    inputPreview:
      input.length > PREVIEW_LENGTH
        ? `${input.slice(0, PREVIEW_LENGTH)}…`
        : input,
    model: run.model,
    createdAt: run.createdAt.toISOString(),
    durationMs: run.durationMs,
    totalTokens: run.totalTokens,
    estimatedCostUsd: run.estimatedCostUsd,
  };
}
