// Rol: estado de la sesión en el navegador. Desde 06 NO guarda tokens (viven en cookies httpOnly que este código
// no puede leer): solo metadatos para la UI (claims, vencimientos, rotaciones). Sincroniza pestañas.
// Capa: estado global del frontend (store), leído por el cliente HTTP y por los componentes.
import { createStore } from '../lib/store'
import type { JwtPayload } from '../lib/jwt'

const STORAGE_KEY = 'jwt-lab.session'

export interface SessionState {
  claims: JwtPayload | null // copia de los claims que devolvió el servidor (no son secretos)
  accessExpiresAt: string | null
  refreshExpiresAt: string | null
  rotations: number
}

export interface SessionMetadata {
  claims: JwtPayload
  accessExpiresAt: string
  refreshExpiresAt: string
}

const EMPTY: SessionState = { claims: null, accessExpiresAt: null, refreshExpiresAt: null, rotations: 0 }

export function readStoredSession(): SessionState {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

// Lo que queda en localStorage ya no sirve para autenticarse: un XSS que lo lea solo obtiene claims y fechas.
export const sessionStore = createStore<SessionState>(readStoredSession())

// Las cookies son compartidas por todas las pestañas automáticamente; los metadatos para la UI, no.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) sessionStore.set(readStoredSession())
})

function save(next: SessionState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  sessionStore.set(next)
}

// Copiamos campo por campo: lo que no está en SessionMetadata no se guarda.
const pick = ({ claims, accessExpiresAt, refreshExpiresAt }: SessionMetadata) => ({ claims, accessExpiresAt, refreshExpiresAt })

export function startSession(meta: SessionMetadata) {
  save({ ...pick(meta), rotations: 0 })
}

export function applyRefresh(meta: SessionMetadata) {
  save({ ...pick(meta), rotations: sessionStore.get().rotations + 1 })
}

export function adoptStoredSession() {
  sessionStore.set(readStoredSession())
}

// Borra solo los metadatos. Las cookies httpOnly las borra el SERVIDOR (Set-Cookie con fecha pasada):
// este JavaScript no podría aunque quisiera.
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStore.set(EMPTY)
}
