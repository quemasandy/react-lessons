import type { TokenUsage } from '../llm/llm-provider.js';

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
  // La corrida terminó, completa o cancelada por el usuario.
  | {
      type: 'done';
      data: {
        reason: 'completed' | 'cancelled';
        durationMs: number;
        usage: TokenUsage | null;
      };
    }
  // Algo falló. Se llama "run-error" y no "error" porque EventSource ya usa
  // "error" para los fallos de conexión, y así no se confunden.
  | { type: 'run-error'; data: { message: string } };

// Estado de una corrida mientras el backend la recuerda.
export type RunStatus = 'running' | 'completed' | 'cancelled' | 'failed';

// Lo que devuelve POST /api/runs.
export interface RunCreated {
  id: string;
  skill: string;
  provider: string;
  model: string;
}
