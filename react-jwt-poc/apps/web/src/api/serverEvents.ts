// Rol: canal Server-Sent Events con el servidor. Escucha "refresca ahora" y refresca; si el canal se cae, lo
// reabre. Mantiene un pequeño estado (conectado, eventos recibidos) para el Token Lab.
// Capa: infraestructura del frontend (fuera de React). App.tsx lo enciende y apaga según haya sesión.
import { createStore } from '../lib/store'
import { sessionStore } from '../auth/session'
import { refreshAccessToken } from './client'
import { addLog } from './requestLog'

export type ChannelStatus = 'off' | 'connecting' | 'open' | 'reconnecting'

export interface PushEvent {
  id: number
  at: Date
  reason: string
  delayMs: number
}

export interface ChannelState {
  status: ChannelStatus
  connectionId: string | null
  closesAt: string | null
  events: PushEvent[]
}

export const channelStore = createStore<ChannelState>({ status: 'off', connectionId: null, closesAt: null, events: [] })

const MAX_FAILURES = 3
let source: EventSource | null = null
let failures = 0
let nextEventId = 1

const update = (patch: Partial<ChannelState>) => channelStore.set((s) => ({ ...s, ...patch }))
const time = (iso: string) => new Date(iso).toLocaleTimeString()

export function startServerEvents() {
  if (!source) open()
}

export function stopServerEvents() {
  source?.close()
  source = null
  failures = 0
  update({ status: 'off', connectionId: null, closesAt: null })
}

function open() {
  update({ status: 'connecting' })
  // EventSource no permite headers: se autentica con la cookie access_token (rama 06), que el navegador manda sola.
  const es = new EventSource('/api/events')
  source = es

  es.addEventListener('hello', (e) => {
    failures = 0
    const data = JSON.parse(e.data) as { connectionId: string; closesAt: string }
    update({ status: 'open', connectionId: data.connectionId, closesAt: data.closesAt })
    addLog({ tone: 'info', label: 'PUSH', note: `Canal SSE abierto. El servidor lo cerrará a las ${time(data.closesAt)}, cuando venza este access token` })
  })

  es.addEventListener('refresh', (e) => {
    const data = JSON.parse(e.data) as { reason: string; maxDelayMs: number }
    // Jitter: si el aviso fue para todos, cada cliente espera un tiempo distinto y el servidor no recibe N refresh a la vez.
    const delayMs = Math.round(Math.random() * data.maxDelayMs)
    channelStore.set((s) => ({ ...s, events: [{ id: nextEventId++, at: new Date(), reason: data.reason, delayMs }, ...s.events].slice(0, 10) }))
    addLog({
      tone: 'info',
      label: 'PUSH',
      note: `Servidor: "refresca ahora" (${data.reason})${delayMs ? ` → espero ${delayMs} ms (jitter)` : ''}`,
    })
    // El evento no trae datos: el refresh decide. Claims nuevos (rol cambiado) o 401 → login (sesión invalidada).
    setTimeout(() => void refreshAccessToken(), delayMs)
  })

  es.onerror = () => {
    if (es !== source) return
    // CONNECTING: el stream terminó y el navegador ya está reintentando solo (campo `retry` del servidor).
    if (es.readyState === EventSource.CONNECTING) {
      update({ status: 'reconnecting' })
      return
    }
    // CLOSED: el navegador se rindió. Pasa si al reconectar recibió un 401 (la cookie del access token ya venció).
    es.close()
    source = null
    if (++failures > MAX_FAILURES) {
      addLog({ tone: 'error', label: 'PUSH', note: 'Canal SSE: demasiados fallos seguidos, dejo de intentar' })
      update({ status: 'off' })
      return
    }
    update({ status: 'reconnecting' })
    addLog({ tone: 'warn', label: 'PUSH', note: 'Canal SSE rechazado al reconectar (access token vencido) → refresco y reabro' })
    void refreshAccessToken().then((ok) => {
      if (ok && sessionStore.get().claims) open()
      else update({ status: 'off' })
    })
  }
}
