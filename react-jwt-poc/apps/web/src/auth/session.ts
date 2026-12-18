// Rol: dónde viven los tokens en el navegador y cómo se guardan/borran. Sincroniza pestañas.
// Capa: estado global del frontend (store), leído por el cliente HTTP y por los componentes.
import { createStore } from '../lib/store'

const STORAGE_KEY = 'jwt-lab.session'

export interface SessionState {
  accessToken: string | null
  refreshToken: string | null
  refreshExpiresAt: string | null
  rotations: number
}

const EMPTY: SessionState = { accessToken: null, refreshToken: null, refreshExpiresAt: null, rotations: 0 }

export function readStoredSession(): SessionState {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

// localStorage sobrevive a recargas, pero cualquier JS de la página puede leerlo:
// un XSS roba AMBOS tokens. La rotación (esta rama) acota el daño; la rama 06 lo evita con cookies httpOnly.
export const sessionStore = createStore<SessionState>(readStoredSession())

// Con rotación, si otra pestaña refresca, el refresh token de ESTA pestaña queda viejo.
// El evento `storage` avisa a las demás pestañas del mismo origen para que adopten el token nuevo.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) sessionStore.set(readStoredSession())
})

function save(next: SessionState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  sessionStore.set(next)
}

export function startSession(tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: string }) {
  save({ ...tokens, rotations: 0 })
}

// 02: tras un refresh cambian LOS DOS tokens. Guardar solo el access dejaría un refresh ya consumido.
export function applyRefresh(tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: string }) {
  save({ ...tokens, rotations: sessionStore.get().rotations + 1 })
}

export function adoptStoredSession() {
  sessionStore.set(readStoredSession())
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStore.set(EMPTY)
}
