// Rol: hook que expone el estado de la sesión (claims y vencimientos; los tokens no son accesibles desde JS).
// Capa: hook de React (lee el store de sesión).
import { sessionStore } from '../auth/session'
import { useStore } from '../lib/store'

export function useSession() {
  const session = useStore(sessionStore)
  return { ...session, authenticated: session.claims !== null }
}
