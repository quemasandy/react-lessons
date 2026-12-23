// Rol: funciones tipadas para cada endpoint de la API (una por ruta).
// Capa: infraestructura del frontend; los componentes llaman a esto, nunca a fetch directo.
import { apiFetch } from './client'
import type { JwtPayload } from '../lib/jwt'

export type Role = 'ADMIN' | 'OPERATOR'

// 06: el body ya no trae tokens (van en cookies httpOnly). Solo lo que la UI necesita mostrar.
export interface LoginResponse {
  tokenTransport: 'cookie'
  claims: JwtPayload
  accessExpiresAt: string
  refreshExpiresAt: string
}

export interface PublicUser {
  id: number
  email: string
  role: Role
  tokenVersion: number
  updatedAt: string
}

export interface GlobalCutoff {
  accessTokensValidAfter: string | null
  // El mismo corte en segundos Unix, para compararlo directo con el claim `iat`.
  accessTokensValidAfterIat: number | null
  sessionsValidAfter: string | null
}

export type CutoffMode = 'REFRESH' | 'LOGIN'

export interface MeResponse {
  fromToken: { id: number; email: string; role: Role; tokenVersion: number; iat: number; jti?: string }
  fromDatabase: PublicUser | null
  inSync: boolean
  globalCutoff: GlobalCutoff
}

export type RevokeReason = 'ROTATED' | 'LOGOUT' | 'REUSE_DETECTED' | 'ADMIN' | 'TOKEN_VERSION' | 'GLOBAL_CUTOFF'

export interface FamilyToken {
  id: number
  tokenHashPreview: string
  createdAt: string
  lastUsedAt: string | null
  revokedAt: string | null
  revokedReason: RevokeReason | null
  replacedById: number | null
}

export interface SessionFamily {
  familyId: string
  userEmail: string
  createdAt: string
  expiresAt: string
  status: 'ACTIVE' | 'EXPIRED' | 'STALE_VERSION' | 'BEFORE_CUTOFF' | RevokeReason
  tokenVersion: number
  tokens: FamilyToken[]
}

export interface PushConnections {
  total: number
  byUser: Record<number, number>
}

export interface DenylistEntry {
  jti: string
  userEmail: string | null
  reason: 'LOGOUT' | 'SELF' | 'ADMIN'
  revokedAt: string
  expiresAt: string
}

export interface DenylistResponse {
  entries: DenylistEntry[]
  pendingPurge: number
  purgeEverySeconds: number
}

export const api = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  // 06: sin body. El servidor lee las cookies, revoca refresh + access (05) y las borra con Set-Cookie.
  logout: () => apiFetch<null>('/auth/logout', { method: 'POST', auth: false }),
  listRevokedAccessTokens: () => apiFetch<DenylistResponse>('/admin/access-tokens/revoked'),
  pushConnections: () => apiFetch<PushConnections>('/admin/events/connections'),
  broadcastRefresh: () => apiFetch<{ notifiedConnections: number }>('/admin/events/refresh-all', { method: 'POST' }),
  revokeJti: (jti: string) =>
    apiFetch<{ jti: string; expiresAt: string }>('/admin/access-tokens/revoke', { method: 'POST', body: { jti } }),
  me: () => apiFetch<MeResponse>('/auth/me'),
  logoutEverywhere: () => apiFetch<{ tokenVersion: number }>('/auth/logout-all', { method: 'POST' }),
  invalidateSessions: (id: number) => apiFetch<PublicUser>(`/admin/users/${id}/invalidate-sessions`, { method: 'POST' }),
  ping: () => apiFetch<{ ok: true; message: string; serverTime: string }>('/lab/ping'),
  adminReport: () => apiFetch<{ ok: true; report: string; grantedBecause: string }>('/lab/admin-report'),
  listUsers: () => apiFetch<PublicUser[]>('/admin/users'),
  changeRole: (id: number, role: Role) => apiFetch<PublicUser>(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } }),
  listSessions: () => apiFetch<SessionFamily[]>('/admin/sessions'),
  revokeSession: (familyId: string) => apiFetch<null>(`/admin/sessions/${familyId}/revoke`, { method: 'POST' }),
  getGlobalCutoff: () => apiFetch<GlobalCutoff>('/admin/global-cutoff'),
  setGlobalCutoff: (mode: CutoffMode) => apiFetch<GlobalCutoff>('/admin/global-cutoff', { method: 'POST', body: { mode } }),
  // 06, laboratorio XSS: lo que haría un script inyectado en esta página. Las cookies viajan igual.
  xssUsesSession: () => apiFetch<MeResponse>('/auth/me', { auth: false, logTag: 'ATACANTE' }),
  // 06, simulador de CSRF: un POST con las cookies pero SIN el header X-CSRF-Token (un sitio ajeno no puede leerlo).
  csrfAttempt: () => apiFetch<unknown>('/auth/logout-all', { method: 'POST', auth: false, csrf: false, logTag: 'ATACANTE' }),
}
