// Tipos que comparte el frontend con el backend.
// Son una copia de los tipos de backend/src (runs, skills, usage y audit):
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

// Tokens usados por la corrida.
export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

// Estados de una corrida guardada.
// "limit": se cortó al llegar al tope de tokens. "interrupted": el backend se apagó mientras corría.
export type RunStatus = 'running' | 'completed' | 'cancelled' | 'limit' | 'failed' | 'interrupted'

// Contenido de cada evento SSE, según su nombre.
export interface RunEventData {
  start: { runId: string; skill: string; provider: string; model: string }
  token: { text: string }
  done: {
    reason: 'completed' | 'cancelled' | 'limit'
    durationMs: number
    usage: TokenUsage | null
    // true si los tokens se estimaron porque el proveedor no los informó.
    usageEstimated: boolean
    estimatedCostUsd: number | null
  }
  'run-error': { message: string }
}

// Una fila del historial (GET /api/runs).
export interface RunSummary {
  id: string
  skill: string
  status: RunStatus
  inputPreview: string
  model: string
  createdAt: string
  durationMs: number | null
  totalTokens: number | null
  estimatedCostUsd: number | null
}

export interface RunPage {
  items: RunSummary[]
  total: number
}

// Una corrida completa (GET /api/runs/:id).
export interface RunDetail {
  id: string
  skill: string
  input: string
  output: string
  status: RunStatus
  provider: string
  model: string
  error: string | null
  promptTokens: number | null
  completionTokens: number | null
  totalTokens: number | null
  usageEstimated: boolean
  estimatedCostUsd: number | null
  durationMs: number | null
  createdAt: string
  finishedAt: string | null
}

// Suma de un grupo de corridas.
export interface UsageTotals {
  runs: number
  totalTokens: number
  estimatedCostUsd: number
}

// GET /api/usage.
export interface UsageSummary {
  today: UsageTotals
  dailyTokenBudget: number
  remainingTokens: number | null
  budgetState: 'ok' | 'near' | 'over'
  runMaxOutputTokens: number
  prices: { inputPerMillionUsd: number; outputPerMillionUsd: number }
  byDay: (UsageTotals & { day: string })[]
  bySkill: (UsageTotals & { skill: string })[]
}

// Una fila de la bitácora de pstack.
export interface AuditRow {
  ts: string
  phase: string
  decision: string
  why: string
  evidence: string
  result: string
  missingEvidence: boolean
}

// GET /api/audit-logs.
export interface AuditLogSummary {
  id: string
  project: string
  file: string
  rows: number
  missingEvidence: number
  lastTs: string | null
}

// GET /api/audit-logs/:id.
export interface AuditLog extends AuditLogSummary {
  entries: AuditRow[]
}
