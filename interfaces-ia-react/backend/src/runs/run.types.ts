import type { TokenUsage } from '../llm/llm-provider.js';
import type { RunStatus } from './run.entity.js';

// Eventos que el backend manda al navegador durante una corrida, por SSE.
// El frontend tiene una copia de estos tipos en frontend/src/api/types.ts:
// si cambias uno, cambia el otro.
export type RunEvent =
  // La corrida arrancó: qué skill, con qué proveedor y modelo.
  | {
      type: 'start';
      data: { runId: string; skill: string; provider: string; model: string };
    }
  // Llegó texto nuevo del modelo.
  | { type: 'token'; data: { text: string } }
  // La corrida terminó: completa, detenida por el usuario o cortada por el tope de tokens.
  | { type: 'done'; data: RunDone }
  // Algo falló. Se llama "run-error" y no "error" porque EventSource ya usa
  // "error" para los fallos de conexión, y así no se confunden.
  | { type: 'run-error'; data: { message: string } };

export interface RunDone {
  reason: 'completed' | 'cancelled' | 'limit';
  durationMs: number;
  usage: TokenUsage | null;
  // true si los tokens se estimaron porque el proveedor no los informó.
  usageEstimated: boolean;
  estimatedCostUsd: number | null;
}

// Lo que devuelve POST /api/runs.
export interface RunCreated {
  id: string;
  skill: string;
  provider: string;
  model: string;
}

// Una fila del historial (GET /api/runs), sin la respuesta completa.
export interface RunSummary {
  id: string;
  skill: string;
  status: RunStatus;
  // Las primeras palabras del encargo, para reconocer la corrida en la lista.
  inputPreview: string;
  model: string;
  createdAt: string;
  durationMs: number | null;
  totalTokens: number | null;
  estimatedCostUsd: number | null;
}

// Una página del historial.
export interface RunPage {
  items: RunSummary[];
  total: number;
}
