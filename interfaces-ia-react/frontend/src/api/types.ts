// Tipos que comparte el frontend con el backend.
// Son una copia de backend/src/runs/run.types.ts y backend/src/skills/skill.types.ts:
// si cambias uno, cambia el otro.

// Una skill del catálogo, tal como la devuelve GET /api/skills.
export interface SkillSummary {
  name: string
  description: string
}

// Respuesta de POST /api/runs.
export interface RunCreated {
  id: string
  skill: string
  provider: string
  model: string
}

// Tokens usados por la corrida, si el proveedor los informa.
export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

// Contenido de cada evento SSE, según su nombre.
export interface RunEventData {
  start: { runId: string; skill: string; provider: string; model: string }
  token: { text: string }
  done: { reason: 'completed' | 'cancelled'; durationMs: number; usage: TokenUsage | null }
  'run-error': { message: string }
}
