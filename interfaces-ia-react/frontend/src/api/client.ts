import type {
  AuditLog,
  AuditLogSummary,
  RunCreated,
  RunDetail,
  RunPage,
  SkillSummary,
  UsageSummary,
} from './types'

// Todas las rutas empiezan con /api. En desarrollo, Vite las reenvía al backend.
const BASE = '/api'

// Lee el mensaje de error que devuelve NestJS ({ message: string | string[] }).
async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] }
    if (Array.isArray(body.message)) return body.message.join('. ')
    if (body.message) return body.message
  } catch {
    // La respuesta no era JSON: se usa el mensaje genérico de abajo.
  }
  return `El backend respondió con un error (${response.status}).`
}

// GET con JSON y un error legible si algo falla.
async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE}${path}`, { signal })
  if (!response.ok) throw new Error(await errorMessage(response))
  return (await response.json()) as T
}

// GET /api/skills: el catálogo para el selector.
export const fetchSkills = (signal?: AbortSignal) => getJson<SkillSummary[]>('/skills', signal)

// GET /api/runs: una página del historial.
export const fetchRuns = (limit: number, offset: number, signal?: AbortSignal) =>
  getJson<RunPage>(`/runs?limit=${limit}&offset=${offset}`, signal)

// GET /api/runs/:id: una corrida completa.
export const fetchRun = (id: string, signal?: AbortSignal) =>
  getJson<RunDetail>(`/runs/${encodeURIComponent(id)}`, signal)

// GET /api/usage: tokens, costo y tope diario.
export const fetchUsage = (signal?: AbortSignal) => getJson<UsageSummary>('/usage', signal)

// GET /api/audit-logs: bitácoras de pstack encontradas.
export const fetchAuditLogs = (signal?: AbortSignal) => getJson<AuditLogSummary[]>('/audit-logs', signal)

// GET /api/audit-logs/:id: una bitácora con sus filas.
export const fetchAuditLog = (id: string, signal?: AbortSignal) =>
  getJson<AuditLog>(`/audit-logs/${encodeURIComponent(id)}`, signal)

// POST /api/runs: lanza una skill con el encargo y devuelve el id de la corrida.
export async function startRun(skill: string, input: string): Promise<RunCreated> {
  const response = await fetch(`${BASE}/runs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, input }),
  })
  if (!response.ok) throw new Error(await errorMessage(response))
  return (await response.json()) as RunCreated
}

// DELETE /api/runs/:id: detiene una corrida en curso.
export async function cancelRun(id: string): Promise<void> {
  const response = await fetch(`${BASE}/runs/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!response.ok) throw new Error(await errorMessage(response))
}

// URL del stream SSE de una corrida, para EventSource.
export function runStreamUrl(id: string): string {
  return `${BASE}/runs/${encodeURIComponent(id)}/stream`
}
