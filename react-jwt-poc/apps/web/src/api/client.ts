// Rol: cliente HTTP único de la app. Adjunta el access token, intercepta el 401 por expiración,
// refresca UNA vez y reintenta la request original. Registra todo en el log.
// Capa: infraestructura del frontend (fuera de React; los componentes lo usan vía api/endpoints.ts).
import { adoptStoredSession, applyRefresh, clearSession, readStoredSession, sessionStore } from '../auth/session'
import { addLog, type LogTag, type LogTone } from './requestLog'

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
  // false para endpoints que no usan access token (login, refresh, logout).
  auth?: boolean
  // Etiqueta para el log (la usa el simulador de robo).
  logTag?: LogTag
}

// Solo estos 401 se arreglan refrescando. Un TOKEN_INVALID (firma rota) o un 403 no mejoran con un token nuevo.
// 04: TOKEN_ISSUED_BEFORE_CUTOFF también: el token es anterior al corte global, pero la sesión puede seguir viva.
// Si el corte fue "duro", el refresh fallará con REFRESH_REVOKED y terminaremos en el login igual.
// 05: TOKEN_REVOKED también: se revocó ESTE token, no la sesión. Si fue un logout, el refresh fallará y vamos al login.
const REFRESHABLE_CODES = new Set(['TOKEN_EXPIRED', 'TOKEN_ISSUED_BEFORE_CUTOFF', 'TOKEN_REVOKED'])

const REFRESH_REASON: Record<string, string> = {
  TOKEN_EXPIRED: 'access token expirado',
  TOKEN_ISSUED_BEFORE_CUTOFF: 'token anterior al corte global',
  TOKEN_REVOKED: 'este access token fue revocado (jti)',
}

// 03: el servidor dice "esta sesión fue invalidada". Refrescar fallaría igual (el refresh token es de la
// versión vieja), así que vamos directo al login sin gastar una request.
const SESSION_ENDED_CODES = new Set(['TOKEN_VERSION_STALE'])

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const first = await send(path, options, options.logTag)
  if (first.ok) return first.data as T

  if (options.auth !== false && first.status === 401 && SESSION_ENDED_CODES.has(first.code ?? '')) {
    addLog({ tone: 'error', label: 'FIN', note: `${first.code}: sesión invalidada en el servidor → login` })
    clearSession()
    throw toError(first)
  }

  const canRefresh = options.auth !== false && first.status === 401 && REFRESHABLE_CODES.has(first.code ?? '')
  if (canRefresh) {
    addLog({ tone: 'info', label: 'INFO', note: `${path}: ${REFRESH_REASON[first.code ?? '']} → refresco y reintento` })
    if (await refreshAccessToken()) {
      // Reintento ÚNICO: si vuelve a fallar no hay bucle, el error sube tal cual.
      const retry = await send(path, options, 'RETRY')
      if (retry.ok) return retry.data as T
      throw toError(retry)
    }
  }
  throw toError(first)
}

// --- Refresh "single-flight" -------------------------------------------------------------
// Si 3 requests reciben 401 a la vez, las 3 esperan la MISMA promesa: un solo POST /auth/refresh.
let refreshInFlight: Promise<boolean> | null = null

export function refreshAccessToken(): Promise<boolean> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function doRefresh(): Promise<boolean> {
  const startedWith = sessionStore.get().refreshToken
  if (!startedWith) return false

  // Single-flight ENTRE PESTAÑAS: el lock de Web Locks es por origen. Sin esto, dos pestañas
  // refrescando con el mismo token se verían, para el servidor, igual que un robo.
  return withCrossTabLock(async () => {
    const stored = readStoredSession()
    if (stored.refreshToken && stored.refreshToken !== startedWith) {
      // Mientras esperábamos el lock, otra pestaña ya rotó: usamos su resultado en vez de refrescar.
      adoptStoredSession()
      addLog({ tone: 'info', label: 'INFO', note: 'Otra pestaña ya refrescó: adopto sus tokens' })
      return true
    }
    return refreshWith(stored.refreshToken ?? startedWith)
  })
}

function withCrossTabLock(fn: () => Promise<boolean>): Promise<boolean> {
  return navigator.locks ? navigator.locks.request('jwt-lab-refresh', fn) : fn()
}

async function refreshWith(refreshToken: string): Promise<boolean> {
  const res = await send('/auth/refresh', { method: 'POST', body: { refreshToken }, auth: false }, 'REFRESH')
  if (res.ok) {
    // Guardamos el par COMPLETO: el refresh token que acabamos de enviar ya no sirve.
    applyRefresh(res.data as { accessToken: string; refreshToken: string; refreshExpiresAt: string })
    return true
  }
  // Refresh rechazado (revocado/expirado): la sesión terminó de verdad, hay que volver al login.
  addLog({ tone: 'error', label: 'FIN', note: `Refresh rechazado (${res.code}) → sesión cerrada` })
  clearSession()
  return false
}

// --- Envío de bajo nivel -------------------------------------------------------------------
interface RawResult {
  ok: boolean
  status: number
  code?: string
  data: unknown
}

async function send(path: string, options: ApiOptions, tag?: LogTag): Promise<RawResult> {
  const { body, auth = true, logTag: _logTag, ...init } = options
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  // Se lee el token en CADA envío: el reintento usa el token recién refrescado, no el viejo.
  const token = sessionStore.get().accessToken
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
    addLog({ tone: 'error', label: 'RED', tag, method, path, note: '¿Está corriendo la API en :3000?' })
    return { ok: false, status: 0, data: { message: 'No se pudo conectar con la API' } }
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null)
  const code: string | undefined = data?.code
  addLog({
    tone: toneFor(response.status),
    label: String(response.status),
    tag,
    method,
    path,
    status: response.status,
    code,
    durationMs: Math.round(performance.now() - started),
  })
  return { ok: response.ok, status: response.status, code, data }
}

function toError(res: RawResult): ApiError {
  const data = res.data as { message?: string | string[] } | null
  const message = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message ?? `HTTP ${res.status}`)
  return new ApiError(res.status, message, res.code)
}

function toneFor(status: number): LogTone {
  if (status < 300) return 'ok'
  if (status === 401 || status === 403) return 'warn'
  return 'error'
}
