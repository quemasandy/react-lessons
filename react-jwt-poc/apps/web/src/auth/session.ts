// Rol: dónde vive el access token en el navegador y cómo se guarda/borra.
// Capa: estado global del frontend (store), leído por el cliente HTTP y por los componentes.
import { createStore } from '../lib/store'

const STORAGE_KEY = 'jwt-lab.accessToken'

export interface SessionState {
  accessToken: string | null
}

// localStorage sobrevive a recargas, pero cualquier JS de la página puede leerlo:
// un XSS roba el token. En la rama 06 lo movemos a una cookie httpOnly.
export const sessionStore = createStore<SessionState>({
  accessToken: localStorage.getItem(STORAGE_KEY),
})

export function setAccessToken(token: string) {
  localStorage.setItem(STORAGE_KEY, token)
  sessionStore.set({ accessToken: token })
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStore.set({ accessToken: null })
}
