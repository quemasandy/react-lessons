// Rol: funciones tipadas para cada endpoint de la API (una por ruta).
// Capa: infraestructura del frontend; los componentes llaman a esto, nunca a fetch directo.
import { apiFetch } from './client'

export type Role = 'ADMIN' | 'OPERATOR'

export interface LoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
}

export interface PublicUser {
  id: number
  email: string
  role: Role
  updatedAt: string
}

export interface MeResponse {
  fromToken: { id: number; email: string; role: Role }
  fromDatabase: PublicUser | null
  inSync: boolean
}

export const api = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  me: () => apiFetch<MeResponse>('/auth/me'),
  ping: () => apiFetch<{ ok: true; message: string; serverTime: string }>('/lab/ping'),
  adminReport: () => apiFetch<{ ok: true; report: string; grantedBecause: string }>('/lab/admin-report'),
  listUsers: () => apiFetch<PublicUser[]>('/admin/users'),
  changeRole: (id: number, role: Role) => apiFetch<PublicUser>(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } }),
}
