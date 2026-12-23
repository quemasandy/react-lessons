// Rol: tarjeta del panel de admin para el canal push: conexiones SSE abiertas y "refresquen todos".
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type PublicUser, type PushConnections } from '../api/endpoints'
import { ApiError } from '../api/client'

export function PushAdminCard() {
  const [data, setData] = useState<{ stats: PushConnections; users: PublicUser[] } | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    let cancelled = false
    Promise.all([api.pushConnections(), api.listUsers()])
      .then(([stats, users]) => !cancelled && setData({ stats, users }))
      .catch((err) => !cancelled && setError(err instanceof ApiError ? err.message : String(err)))
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function broadcast() {
    try {
      const { notifiedConnections } = await api.broadcastRefresh()
      setNotice(`Aviso enviado a ${notifiedConnections} conexiones. Cada una refresca tras un jitter de 0 a 3 s: mira el log.`)
      reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err))
    }
  }

  return (
    <section className="card">
      <h2>Canal push (SSE)</h2>
      <p className="hint">
        Conexiones abiertas en <strong>esta</strong> instancia de la API. Cambiar un rol, invalidar sesiones, revocar una sesión o
        hacer un corte global ya avisan solos a los afectados.
      </p>
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      <p>
        Total: <strong>{data?.stats.total ?? '—'}</strong>
        {data?.users.map((u) => (
          <span key={u.id} className="muted">
            {' '}
            · {u.email}: {data.stats.byUser[u.id] ?? 0}
          </span>
        ))}
      </p>
      <div className="buttons">
        <button className="danger" onClick={() => void broadcast()}>
          Pedir a todos que refresquen
        </button>
        <button className="ghost small" onClick={reload}>
          recargar
        </button>
      </div>
    </section>
  )
}
