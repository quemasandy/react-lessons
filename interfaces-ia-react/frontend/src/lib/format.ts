import type { RunStatus } from '../api/types'

// Texto de cada estado, igual en todas las pantallas.
export const STATUS_LABEL: Record<RunStatus | 'idle' | 'connecting' | 'streaming', string> = {
  idle: 'Sin corrida',
  connecting: 'Conectando…',
  streaming: 'Respondiendo…',
  running: 'En curso',
  completed: 'Terminado',
  cancelled: 'Detenido',
  limit: 'Cortado por el tope',
  failed: 'Falló',
  interrupted: 'Interrumpido',
}

// 12345 → "12.345", con el separador de miles en español.
export const formatTokens = (n: number | null) => (n === null ? '—' : n.toLocaleString('es'))

// Costo en dólares. Con el plan gratuito suele ser 0.
export function formatCost(usd: number | null): string {
  if (usd === null) return '—'
  if (usd === 0) return '$0'
  return `$${usd < 0.01 ? usd.toFixed(4) : usd.toFixed(2)}`
}

// Milisegundos → "2,3 s".
export const formatDuration = (ms: number | null) =>
  ms === null ? '—' : `${(ms / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} s`

// Fecha ISO → fecha y hora locales, cortas.
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })
