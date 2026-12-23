// Rol: tarjeta del panel de admin para la denylist: revocar un access token por jti y ver los revocados vigentes.
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type DenylistResponse } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useNow } from '../hooks/useNow'

const REASON_LABEL = { LOGOUT: 'logout', SELF: 'revocado por su dueño', ADMIN: 'admin' } as const

export function DenylistCard() {
  const [data, setData] = useState<DenylistResponse | null>(null)
  const [jti, setJti] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)
  const now = useNow()

  useEffect(() => {
    let cancelled = false
    api
      .listRevokedAccessTokens()
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && setError(err instanceof ApiError ? err.message : String(err)))
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function revoke() {
    try {
      await api.revokeJti(jti.trim())
      setJti('')
      setError(null)
      reload()
    } catch (err) {
      setError(err instanceof ApiError ? `${err.status} ${err.code ?? ''}: ${err.message}` : String(err))
    }
  }

  return (
    <section className="card">
      <h2>Denylist de access tokens (jti)</h2>
      <p className="hint">
        Pega el <code>jti</code> de un token (lo ves en la tabla de Claims del Token Lab). Como el admin no tiene el token, el
        servidor no sabe su <code>exp</code> y guarda la fila el TTL máximo de un access token.
      </p>
      {error && <p className="error">{error}</p>}
      <div className="buttons">
        <input
          className="jti-input"
          placeholder="jti (UUID)"
          value={jti}
          onChange={(e) => setJti(e.target.value)}
          aria-label="jti a revocar"
        />
        <button className="danger" onClick={() => void revoke()} disabled={!jti.trim()}>
          revocar jti
        </button>
      </div>
      <table className="denylist">
        <thead>
          <tr>
            <th>jti</th>
            <th>usuario</th>
            <th>motivo</th>
            <th>se borra en</th>
          </tr>
        </thead>
        <tbody>
          {data?.entries.map((e) => {
            const left = Math.max(0, Math.ceil((new Date(e.expiresAt).getTime() - now) / 1000))
            return (
              <tr key={e.jti}>
                <td>
                  <code title={e.jti}>{e.jti.slice(0, 8)}…</code>
                </td>
                <td>{e.userEmail ?? <span className="muted">desconocido</span>}</td>
                <td>{REASON_LABEL[e.reason]}</td>
                <td className={left === 0 ? 'muted' : ''}>{left === 0 ? 'ya expiró: espera la limpieza' : `${left}s`}</td>
              </tr>
            )
          })}
          {data?.entries.length === 0 && (
            <tr>
              <td colSpan={4} className="muted">
                Vacía. Lo normal: la denylist solo guarda tokens revocados que todavía no expiraron.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {data && (
        <p className="hint">
          Filas vencidas esperando la limpieza: {data.pendingPurge} (se borran cada {data.purgeEverySeconds}s).
        </p>
      )}
      <button className="ghost small" onClick={reload}>
        recargar
      </button>
    </section>
  )
}
