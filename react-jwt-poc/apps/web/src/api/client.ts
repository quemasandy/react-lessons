// Rol: cliente HTTP único de la app. Desde 06 no toca tokens: el navegador manda las cookies solo. Este cliente
// agrega el header CSRF, intercepta el 401, refresca UNA vez y reintenta la request original. Registra todo en el log.
// Capa: infraestructura del frontend (fuera de React; los componentes lo usan vía api/endpoints.ts).
import { adoptStoredSession, applyRefresh, clearSession, sessionStore, type SessionMetadata } from '../auth/session'
import { readCookie } from '../lib/cookies'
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
  // false para endpoints que no son "de sesión" (login, refresh, logout): ante un 401 no se intenta refrescar.
  // 06: las cookies viajan igual (el navegador no pregunta); esto solo controla el refresco automático.
  auth?: boolean
  // 06: false para NO mandar el header X-CSRF-Token (lo usa el simulador de CSRF).
  csrf?: boolean
  // Etiqueta para el log (la usan los simuladores de ataque).
  logTag?: LogTag
}

// Solo estos 401 se arreglan refrescando. Un TOKEN_INVALID (firma rota) o un 403 no mejoran con un token nuevo.
// 04: TOKEN_ISSUED_BEFORE_CUTOFF también: el token es anterior al corte global, pero la sesión puede seguir viva.
// Si el corte fue "duro", el refresh fallará con REFRESH_REVOKED y terminaremos en el login igual.
// 05: TOKEN_REVOKED también: se revocó ESTE token, no la sesión. Si fue un logout, el refresh fallará y vamos al login.
// 06: NO_TOKEN también, si creemos tener sesión: la cookie access_token tiene Max-Age = TTL, así que al expirar
// el navegador la borra y el servidor ya no la recibe. La cookie de refresh sigue ahí (aunque no la veamos).
const REFRESHABLE_CODES = new Set(['TOKEN_EXPIRED', 'TOKEN_ISSUED_BEFORE_CUTOFF', 'TOKEN_REVOKED', 'NO_TOKEN'])

const REFRESH_REASON: Record<string, string> = {
  NO_TOKEN: 'el navegador ya descartó la cookie del access token (expiró)',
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

  const hasSession = sessionStore.get().claims !== null
  const canRefresh = options.auth !== false && hasSession && first.status === 401 && REFRESHABLE_CODES.has(first.code ?? '')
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
  // 06: no podemos ver el refresh token (httpOnly), pero csrf_token cambia en cada refresh. Nos sirve de "testigo".
  const startedWith = readCookie('csrf_token')

  // Single-flight ENTRE PESTAÑAS: con cookies, todas las pestañas mandan el MISMO refresh token. Sin el lock,
  // dos pestañas refrescando a la vez se verían, para el servidor, igual que un robo (rama 02).
  return withCrossTabLock(async () => {
    if (readCookie('csrf_token') !== startedWith) {
      // Mientras esperábamos el lock, otra pestaña ya renovó las cookies: no hay nada que hacer.
      adoptStoredSession()
      addLog({ tone: 'info', label: 'INFO', note: 'Otra pestaña ya refrescó: las cookies nuevas ya están en el navegador' })
      return true
    }
    return refreshViaCookie()
  })
}

function withCrossTabLock(fn: () => Promise<boolean>): Promise<boolean> {
  return navigator.locks ? navigator.locks.request('jwt-lab-refresh', fn) : fn()
}

async function refreshViaCookie(): Promise<boolean> {
  // Sin body: el navegador adjunta la cookie refresh_token (Path=/api/auth) y el servidor responde con Set-Cookie.
  const res = await send('/auth/refresh', { method: 'POST', auth: false }, 'REFRESH')
  if (res.ok) {
    applyRefresh(res.data as SessionMetadata)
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
  const { body, auth: _auth, csrf = true, logTag: _logTag, ...init } = options
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  // 06: double-submit. Copiamos csrf_token (legible) en un header. Un sitio ajeno no puede leer la cookie,
  // así que no puede fabricar este header. Se lee en CADA envío porque cambia con cada refresh.
  const csrfToken = readCookie('csrf_token')
  if (csrf && csrfToken && method !== 'GET') headers.set('X-CSRF-Token', csrfToken)

  const started = performance.now()
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      // same-origin es el valor por defecto: las cookies viajan solas a nuestro propio origen.
      credentials: 'same-origin',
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
