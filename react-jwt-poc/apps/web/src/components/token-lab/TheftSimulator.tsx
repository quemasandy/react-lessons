// Rol: simula el robo de un refresh token para ver la detección de reutilización en acción.
// Capa: componente de React. El "atacante" llama a /auth/refresh sin tocar la sesión de esta pestaña.
import { useState } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/client'
import { useSession } from '../../hooks/useSession'

const shorten = (t: string) => `${t.slice(0, 10)}…`

export function TheftSimulator() {
  const { refreshToken } = useSession()
  const [stolen, setStolen] = useState<string | null>(null)
  const [attackerToken, setAttackerToken] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<string | null>(null)

  function steal() {
    setStolen(refreshToken)
    setAttackerToken(null)
    setOutcome('El atacante copió el refresh token (piensa en un XSS o un log filtrado). Todavía nadie lo sabe.')
  }

  async function attackerUses(token: string, label: string) {
    try {
      const res = await api.attackerRefresh(token)
      setAttackerToken(res.refreshToken)
      setOutcome(
        `${label}: 200. El atacante obtuvo tokens nuevos y el tuyo quedó rotado. Cuando tu pestaña refresque, el servidor verá un token ya usado y matará la familia entera, también la copia del atacante.`,
      )
    } catch (err) {
      const code = err instanceof ApiError ? err.code : String(err)
      setOutcome(
        code === 'REFRESH_REUSED'
          ? `${label}: 401 REFRESH_REUSED. El token ya había sido rotado: el servidor detectó la reutilización y revocó toda la familia. Tu próximo refresh fallará también.`
          : `${label}: 401 ${code}. La familia ya estaba revocada.`,
      )
    }
  }

  return (
    <section className="card">
      <h2>Simulador de robo</h2>
      <p className="hint">
        Escenario A (el atacante llega tarde): <em>robar</em> → <em>Refrescar ahora</em> → <em>el atacante usa el robado</em>. Escenario
        B (el atacante llega primero): <em>robar</em> → <em>el atacante usa el robado</em> → <em>Refrescar ahora</em>.
      </p>
      <div className="buttons">
        <button className="ghost" onClick={steal} disabled={!refreshToken}>
          1. Robar el refresh token actual
        </button>
        <button className="danger" onClick={() => stolen && void attackerUses(stolen, 'Token robado')} disabled={!stolen}>
          2. El atacante usa el token robado
        </button>
        <button className="danger" onClick={() => attackerToken && void attackerUses(attackerToken, 'Token del atacante')} disabled={!attackerToken}>
          3. El atacante usa SU token nuevo
        </button>
      </div>
      {stolen && (
        <p className="hint">
          Robado: <code>{shorten(stolen)}</code>
          {attackerToken && (
            <>
              {' '}
              · del atacante: <code>{shorten(attackerToken)}</code>
            </>
          )}
          {refreshToken && (
            <>
              {' '}
              · el tuyo ahora: <code>{shorten(refreshToken)}</code>
            </>
          )}
        </p>
      )}
      {outcome && <p className="notice">{outcome}</p>}
    </section>
  )
}
