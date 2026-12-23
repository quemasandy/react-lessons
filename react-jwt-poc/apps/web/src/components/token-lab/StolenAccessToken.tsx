// Rol: simula el robo de un ACCESS token (no del refresh) y su revocación individual por jti.
// Capa: componente de React. El "atacante" llama a la API con el token copiado, sin refresco automático.
import { useState } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/client'
import { useSession } from '../../hooks/useSession'
import { decodeJwt } from '../../lib/jwt'

export function StolenAccessToken() {
  const { accessToken, decoded } = useSession()
  const [stolen, setStolen] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<string | null>(null)
  const stolenJti = stolen ? String(decodeJwt(stolen)?.payload.jti ?? '') : null
  const currentJti = String(decoded?.payload.jti ?? '')

  function steal() {
    setStolen(accessToken)
    setOutcome('El atacante copió tu access token (un log, una captura de pantalla, una extensión del navegador). No tiene tu refresh token.')
  }

  async function attackerUses() {
    if (!stolen) return
    try {
      await api.attackerPing(stolen)
      setOutcome('Atacante: 200. Con un JWT "puro" nada lo detiene hasta su exp.')
    } catch (err) {
      setOutcome(`Atacante: ${err instanceof ApiError ? `${err.status} ${err.code}` : String(err)}. Y no puede refrescar: no tiene refresh token.`)
    }
  }

  async function revoke() {
    if (!stolen) return
    // RFC 7009: quien tiene el token puede revocarlo, sin más autenticación.
    const { revoked } = await api.revokeAccessToken(stolen)
    setOutcome(
      revoked
        ? `jti ${stolenJti?.slice(0, 8)}… en la denylist hasta su exp. Tu próxima request con ese token recibirá 401 TOKEN_REVOKED y tu pestaña refrescará sola (tu sesión sigue viva).`
        : 'El servidor no guardó nada: el token ya había expirado (y por lo tanto ya no sirve).',
    )
  }

  return (
    <section className="card">
      <h2>Access token robado</h2>
      <p className="hint">
        Orden sugerido: <em>1</em> → <em>2</em> (200) → <em>3</em> → <em>2</em> (401) → <em>GET /lab/ping</em> en Sondas (401 → REFRESH → RETRY).
      </p>
      <div className="buttons">
        <button className="ghost" onClick={steal} disabled={!accessToken}>
          1. El atacante copia mi access token
        </button>
        <button className="danger" onClick={() => void attackerUses()} disabled={!stolen}>
          2. El atacante llama a GET /lab/ping
        </button>
        <button onClick={() => void revoke()} disabled={!stolen}>
          3. Revocar ese token (POST /auth/revoke)
        </button>
      </div>
      {stolen && (
        <p className="hint">
          jti robado: <code>{stolenJti}</code>
          {currentJti && currentJti !== stolenJti && (
            <>
              {' '}
              · tu jti ahora: <code>{currentJti}</code>
            </>
          )}
        </p>
      )}
      {outcome && <p className="notice">{outcome}</p>}
    </section>
  )
}
