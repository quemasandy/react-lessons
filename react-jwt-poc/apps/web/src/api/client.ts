// Rol: cliente HTTP único de la app. Adjunta el access token, registra cada request y normaliza errores.
// Capa: infraestructura del frontend (fuera de React; los componentes lo usan vía api/endpoints.ts).
import { clearSession, sessionStore } from '../auth/session'
import { addLog, type LogTone } from './requestLog'

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  // false para endpoints públicos (login): no tiene sentido mandar un token.
  auth?: boolean
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, auth = true, ...init } = options
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const token = sessionStore.get().accessToken
  // El token viaja en CADA request: el servidor no guarda sesión, la reconstruye desde el JWT.
  if (auth && token) headers.set('Authorization', `Bearer ${token}`)

  const started = performance.now()
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    addLog({ tone: 'error', label: 'RED', method, path, note: '¿Está corriendo la API en :3000?' })
    throw new ApiError(0, 'No se pudo conectar con la API')
  }

  const durationMs = Math.round(performance.now() - started)
  const data = await response.json().catch(() => null)
  const code: string | undefined = data?.code
  addLog({
    tone: toneFor(response.status),
    label: String(response.status),
    method,
    path,
    status: response.status,
    code,
    durationMs,
  })

  if (!response.ok) {
    // 00-base: no hay refresh token. Si el access token expira, la única salida es volver a hacer login.
    if (response.status === 401 && code === 'TOKEN_EXPIRED') {
      addLog({ tone: 'info', label: 'INFO', note: 'Token expirado y sin refresh token → hay que hacer login de nuevo' })
      clearSession()
    }
    const message = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message ?? response.statusText)
    throw new ApiError(response.status, message, code)
  }
  return data as T
}

function toneFor(status: number): LogTone {
  if (status < 300) return 'ok'
  if (status === 401 || status === 403) return 'warn'
  return 'error'
}
