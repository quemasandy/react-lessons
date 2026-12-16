// Rol: registro de cada request HTTP (status, código de error, duración) para el panel de log.
// Capa: estado global del frontend (store). Lo escribe el cliente HTTP; lo lee <RequestLog>.
import { createStore } from '../lib/store'

export type LogTone = 'ok' | 'warn' | 'error' | 'info'

export interface LogEntry {
  id: number
  at: Date
  tone: LogTone
  label: string // p. ej. "200", "401", "LOGIN", "INFO"
  method?: string
  path?: string
  status?: number
  code?: string
  durationMs?: number
  note?: string
}

const MAX_ENTRIES = 200
let nextId = 1

export const requestLogStore = createStore<LogEntry[]>([])

export function addLog(entry: Omit<LogEntry, 'id' | 'at'>) {
  requestLogStore.set((prev) => [{ ...entry, id: nextId++, at: new Date() }, ...prev].slice(0, MAX_ENTRIES))
}

export function clearLog() {
  requestLogStore.set([])
}
