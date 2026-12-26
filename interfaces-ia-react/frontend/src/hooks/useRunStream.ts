import { useEffect, useReducer } from 'react'
import { runStreamUrl } from '../api/client'
import type { RunEventData, TokenUsage } from '../api/types'

// En qué punto está la corrida que se muestra en pantalla.
// "limit" significa que la respuesta se cortó al llegar al tope de tokens.
export type RunStatus = 'idle' | 'connecting' | 'streaming' | 'completed' | 'cancelled' | 'limit' | 'failed'

export interface RunState {
  status: RunStatus
  // Texto acumulado de la respuesta.
  text: string
  // Proveedor y modelo, llegan en el evento start.
  provider: string | null
  model: string | null
  durationMs: number | null
  usage: TokenUsage | null
  // true si los tokens se estimaron porque el proveedor no los informó.
  usageEstimated: boolean
  estimatedCostUsd: number | null
  error: string | null
}

export const initialRunState: RunState = {
  status: 'idle',
  text: '',
  provider: null,
  model: null,
  durationMs: null,
  usage: null,
  usageEstimated: false,
  estimatedCostUsd: null,
  error: null,
}

// Acciones que cambian el estado. Un reducer deja todas las transiciones en un solo lugar.
type Action =
  | { type: 'connect' }
  | { type: 'start'; data: RunEventData['start'] }
  | { type: 'token'; data: RunEventData['token'] }
  | { type: 'done'; data: RunEventData['done'] }
  | { type: 'fail'; message: string }

export function runReducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case 'connect':
      return { ...initialRunState, status: 'connecting' }
    case 'start':
      return { ...state, status: 'streaming', provider: action.data.provider, model: action.data.model }
    case 'token':
      return { ...state, status: 'streaming', text: state.text + action.data.text }
    case 'done':
      return {
        ...state,
        status: action.data.reason,
        durationMs: action.data.durationMs,
        usage: action.data.usage,
        usageEstimated: action.data.usageEstimated,
        estimatedCostUsd: action.data.estimatedCostUsd,
      }
    case 'fail':
      return { ...state, status: 'failed', error: action.message }
  }
}

// Abre el stream SSE de una corrida y va armando su estado.
// Con runId null no hace nada: la pantalla está esperando que se lance algo.
export function useRunStream(runId: string | null): RunState {
  const [state, dispatch] = useReducer(runReducer, initialRunState)

  useEffect(() => {
    if (!runId) return
    dispatch({ type: 'connect' })
    const source = new EventSource(runStreamUrl(runId))
    // Cuando la corrida termina se cierra a mano: si no, EventSource reconectaría solo.
    let finished = false

    // Cada evento trae JSON en data; se convierte y se pasa al reducer.
    const listen = <K extends keyof RunEventData>(name: K, handle: (data: RunEventData[K]) => void) =>
      source.addEventListener(name, (event) => handle(JSON.parse((event as MessageEvent<string>).data)))

    listen('start', (data) => dispatch({ type: 'start', data }))
    listen('token', (data) => dispatch({ type: 'token', data }))
    listen('done', (data) => {
      finished = true
      source.close()
      dispatch({ type: 'done', data })
    })
    listen('run-error', (data) => {
      finished = true
      source.close()
      dispatch({ type: 'fail', message: data.message })
    })
    // "error" es el evento propio de EventSource cuando se cae la conexión.
    source.addEventListener('error', () => {
      if (finished) return
      finished = true
      source.close()
      dispatch({ type: 'fail', message: 'Se perdió la conexión con el backend.' })
    })

    // Limpieza: al cambiar de corrida o desmontar el componente, se cierra el stream.
    return () => {
      finished = true
      source.close()
    }
  }, [runId])

  return state
}
