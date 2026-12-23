// Rol: funciones tipadas para cada endpoint de la API (una por ruta).
// Capa: infraestructura del frontend; los componentes llaman a esto, nunca a fetch directo.
import { apiFetch } from './client'

export type Role = 'ADMIN' | 'OPERATOR'

export interface LoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  refreshToken: string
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

export type RefreshResponse = Omit<LoginResponse, 'tokenType'>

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
  // 05: mandamos también el access token para que el servidor lo meta en la denylist.
  logout: (refreshToken: string, accessToken?: string) =>
    apiFetch<null>('/auth/logout', { method: 'POST', body: { refreshToken, accessToken }, auth: false }),
  revokeAccessToken: (token: string) =>
    apiFetch<{ revoked: boolean }>('/auth/revoke', { method: 'POST', body: { token }, auth: false }),
  listRevokedAccessTokens: () => apiFetch<DenylistResponse>('/admin/access-tokens/revoked'),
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
  // Para el simulador de robo: un refresh "a mano", sin tocar la sesión de esta pestaña.
  attackerRefresh: (refreshToken: string) =>
    apiFetch<RefreshResponse>('/auth/refresh', { method: 'POST', body: { refreshToken }, auth: false, logTag: 'ATACANTE' }),
  // 05: el atacante usa un access token robado. auth: false = sin refresco automático (no tiene refresh token).
  attackerPing: (stolenAccessToken: string) =>
    apiFetch<{ ok: true; message: string }>('/lab/ping', {
      auth: false,
      headers: { Authorization: `Bearer ${stolenAccessToken}` },
      logTag: 'ATACANTE',
    }),
}
