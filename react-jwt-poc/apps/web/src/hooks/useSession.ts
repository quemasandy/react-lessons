// Rol: hook que expone los tokens actuales y el access token decodificado.
// Capa: hook de React (lee el store de sesión).
import { useMemo } from 'react'
import { sessionStore } from '../auth/session'
import { decodeJwt } from '../lib/jwt'
import { useStore } from '../lib/store'

export function useSession() {
  const session = useStore(sessionStore)
  // useMemo: solo re-decodifica cuando cambia el token, no en cada render.
  const decoded = useMemo(() => (session.accessToken ? decodeJwt(session.accessToken) : null), [session.accessToken])
  return { ...session, decoded }
}
