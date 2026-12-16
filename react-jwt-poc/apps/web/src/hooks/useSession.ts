// Rol: hook que expone el access token actual y su versión decodificada.
// Capa: hook de React (lee el store de sesión).
import { useMemo } from 'react'
import { sessionStore } from '../auth/session'
import { decodeJwt } from '../lib/jwt'
import { useStore } from '../lib/store'

export function useSession() {
  const { accessToken } = useStore(sessionStore)
  // useMemo: solo re-decodifica cuando cambia el token, no en cada render.
  const decoded = useMemo(() => (accessToken ? decodeJwt(accessToken) : null), [accessToken])
  return { accessToken, decoded }
}
