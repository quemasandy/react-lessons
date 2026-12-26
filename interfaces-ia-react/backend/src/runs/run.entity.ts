import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// Estados posibles de una corrida guardada.
// "limit": se cortó al llegar al tope de tokens. "interrupted": el backend se
// apagó mientras corría y no se sabe cómo terminó.
export const RUN_STATUSES = [
  'running',
  'completed',
  'cancelled',
  'limit',
  'failed',
  'interrupted',
] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

// Una corrida en la tabla "runs" de SQLite. TypeORM crea la tabla a partir de esta clase.
@Entity('runs')
export class RunEntity {
  // El mismo id que usa el stream SSE.
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  skill: string;

  // El encargo tal como lo escribió el usuario.
  @Column('text')
  input: string;

  // La respuesta completa, que se arma con los tokens que llegaron.
  @Column('text', { default: '' })
  output: string;

  @Column('text')
  status: RunStatus;

  @Column('text')
  provider: string;

  @Column('text')
  model: string;

  // Mensaje para mostrar si la corrida falló.
  @Column('text', { nullable: true })
  error: string | null;

  @Column('integer', { nullable: true })
  promptTokens: number | null;

  @Column('integer', { nullable: true })
  completionTokens: number | null;

  @Column('integer', { nullable: true })
  totalTokens: number | null;

  // true si el proveedor no informó los tokens y se estimaron a partir del texto.
  @Column('boolean', { default: false })
  usageEstimated: boolean;

  // Costo estimado en dólares con los precios de backend/.env.
  @Column('real', { nullable: true })
  estimatedCostUsd: number | null;

  @Column('integer', { nullable: true })
  durationMs: number | null;

  // Índice: el historial se ordena y se filtra por fecha.
  @Index()
  @Column('datetime')
  createdAt: Date;

  @Column('datetime', { nullable: true })
  finishedAt: Date | null;
}
