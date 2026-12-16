// Rol: dónde viven los tokens en el navegador y cómo se guardan/borran.
// Capa: estado global del frontend (store), leído por el cliente HTTP y por los componentes.
import { createStore } from '../lib/store'

const STORAGE_KEY = 'jwt-lab.session'

export interface SessionState {
  accessToken: string | null
  refreshToken: string | null
  refreshExpiresAt: string | null
}

const EMPTY: SessionState = { accessToken: null, refreshToken: null, refreshExpiresAt: null }

function load(): SessionState {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

// localStorage sobrevive a recargas, pero cualquier JS de la página puede leerlo:
// un XSS roba AMBOS tokens, y el refresh vale 7 días. En la rama 06 los movemos a cookies httpOnly.
export const sessionStore = createStore<SessionState>(load())

function save(next: SessionState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  sessionStore.set(next)
}

export function startSession(tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: string }) {
  save(tokens)
}

// Tras un refresh solo cambia el access token: en 01 el refresh token se reutiliza tal cual.
export function setAccessToken(accessToken: string) {
  save({ ...sessionStore.get(), accessToken })
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStore.set(EMPTY)
}
