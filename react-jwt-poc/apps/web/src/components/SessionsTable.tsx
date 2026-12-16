// Rol: tabla de sesiones (refresh tokens) con opción de revocarlas desde el panel de admin.
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type SessionRow } from '../api/endpoints'
import { ApiError } from '../api/client'

function sessionState(s: SessionRow): { label: string; className: string } {
  if (s.revokedAt) return { label: 'revocada', className: 'state-revoked' }
  if (new Date(s.expiresAt) <= new Date()) return { label: 'expirada', className: 'state-expired' }
  return { label: 'activa', className: 'state-active' }
}

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString() : '—')

export function SessionsTable() {
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    let cancelled = false
    api
      .listSessions()
      .then((rows) => {
        if (cancelled) return
        setSessions(rows)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof ApiError ? `${err.status} ${err.code ?? ''}: ${err.message}` : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function revoke(id: number) {
    await api.revokeSession(id).catch((err) => setError(String(err)))
    reload()
  }

  return (
    <section className="card">
      <h2>Sesiones (refresh tokens)</h2>
      <p className="hint">
        Una fila por login. La columna <em>hash</em> es todo lo que guarda la DB. Revocar corta la sesión en el próximo refresh, no
        al instante: el access token vigente dura hasta su <code>exp</code>.
      </p>
      {error && <p className="error">{error}</p>}
      <table className="sessions">
        <thead>
          <tr>
            <th>id</th>
            <th>usuario</th>
            <th>hash (SHA-256)</th>
            <th>creada</th>
            <th>último uso</th>
            <th>estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => {
            const state = sessionState(s)
            return (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.userEmail}</td>
                <td>
                  <code>{s.tokenHashPreview}</code>
                </td>
                <td>{fmt(s.createdAt)}</td>
                <td>{fmt(s.lastUsedAt)}</td>
                <td>
                  <span className={`state ${state.className}`}>{state.label}</span>
                </td>
                <td>
                  {state.label === 'activa' && (
                    <button className="small" onClick={() => void revoke(s.id)}>
                      revocar
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <button className="ghost small" onClick={reload}>
        recargar
      </button>
    </section>
  )
}
