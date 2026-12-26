import type { RunCreated, SkillSummary } from './types'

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

// GET /api/skills: el catálogo para el selector.
export async function fetchSkills(signal?: AbortSignal): Promise<SkillSummary[]> {
  const response = await fetch(`${BASE}/skills`, { signal })
  if (!response.ok) throw new Error(await errorMessage(response))
  return (await response.json()) as SkillSummary[]
}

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
