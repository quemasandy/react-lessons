import type { AuditLog, RunDetail, RunSummary, SkillSummary, UsageSummary } from '../api/types'

// Datos que devuelve el backend falso. Cada prueba puede cambiar lo que necesite.
export interface FakeData {
  skills: SkillSummary[]
  runs: RunSummary[]
  details: Record<string, RunDetail>
  usage: UsageSummary
  audit: AuditLog[]
  // Si está, POST /api/runs responde este error.
  startError?: { status: number; message: string }
}

export const skills: SkillSummary[] = [
  { name: 'afinar-pedido', description: 'Convierte un pedido vago en un encargo claro.' },
  { name: 'explicalo-simple', description: 'Explica en lenguaje llano.' },
]

// Un resumen de costo sin uso, con 14 días vacíos.
export function emptyUsage(overrides: Partial<UsageSummary> = {}): UsageSummary {
  return {
    today: { runs: 0, totalTokens: 0, estimatedCostUsd: 0 },
    dailyTokenBudget: 1000,
    remainingTokens: 1000,
    budgetState: 'ok',
    runMaxOutputTokens: 1024,
    prices: { inputPerMillionUsd: 0, outputPerMillionUsd: 0 },
    byDay: Array.from({ length: 14 }, (_, i) => ({
      day: `2026-12-${String(13 + i).padStart(2, '0')}`,
      runs: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
    })),
    bySkill: [],
    ...overrides,
  }
}

export function runDetail(overrides: Partial<RunDetail> = {}): RunDetail {
  return {
    id: 'run-1',
    skill: 'afinar-pedido',
    input: 'arregla el checkout',
    output: 'Primero reproduce el bug.',
    status: 'completed',
    provider: 'nvidia-nim',
    model: 'nvidia/modelo',
    error: null,
    promptTokens: 40,
    completionTokens: 12,
    totalTokens: 52,
    usageEstimated: false,
    estimatedCostUsd: 0,
    durationMs: 2300,
    createdAt: '2026-12-26T10:00:00.000Z',
    finishedAt: '2026-12-26T10:00:02.300Z',
    ...overrides,
  }
}

// fetch falso que responde como el backend según la ruta y el método.
export function mockBackend(partial: Partial<FakeData> = {}) {
  const data: FakeData = { skills, runs: [], details: {}, usage: emptyUsage(), audit: [], ...partial }

  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    const path = url.split('?')[0]
    if (path === '/api/skills') return Response.json(data.skills)
    if (path === '/api/usage') return Response.json(data.usage)
    if (path === '/api/audit-logs') {
      return Response.json(data.audit.map(({ entries: _entries, ...summary }) => summary))
    }
    if (path.startsWith('/api/audit-logs/')) {
      const log = data.audit.find((l) => `/api/audit-logs/${l.id}` === path)
      return log ? Response.json(log) : Response.json({ message: 'No existe esa bitácora' }, { status: 404 })
    }
    if (path === '/api/runs' && method === 'POST') {
      if (data.startError) return Response.json({ message: data.startError.message }, { status: data.startError.status })
      const body = JSON.parse(init?.body as string)
      return Response.json({ id: 'run-1', skill: body.skill, provider: 'nvidia-nim', model: 'nvidia/modelo' }, { status: 201 })
    }
    if (path === '/api/runs') {
      const params = new URLSearchParams(url.split('?')[1])
      const limit = Number(params.get('limit') ?? 20)
      const offset = Number(params.get('offset') ?? 0)
      return Response.json({ items: data.runs.slice(offset, offset + limit), total: data.runs.length })
    }
    if (path.startsWith('/api/runs/') && method === 'DELETE') return new Response(null, { status: 204 })
    if (path.startsWith('/api/runs/')) {
      const detail = data.details[path.slice('/api/runs/'.length)]
      return detail ? Response.json(detail) : Response.json({ message: 'No existe esa corrida en el historial' }, { status: 404 })
    }
    return new Response('no encontrado', { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, data }
}
