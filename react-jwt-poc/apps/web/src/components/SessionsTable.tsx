// Rol: lista de sesiones (familias de refresh tokens) con su cadena de rotaciones y opción de revocarlas.
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type FamilyToken, type SessionFamily } from '../api/endpoints'
import { ApiError } from '../api/client'

const STATUS_LABEL: Record<SessionFamily['status'], string> = {
  ACTIVE: 'activa',
  EXPIRED: 'expirada',
  ROTATED: 'rotada',
  LOGOUT: 'logout',
  REUSE_DETECTED: 'ROBO DETECTADO',
  ADMIN: 'revocada por admin',
  TOKEN_VERSION: 'invalidada (versión)',
  STALE_VERSION: 'invalidada, aún sin usar',
  GLOBAL_CUTOFF: 'corte global',
  BEFORE_CUTOFF: 'anterior al corte, aún sin usar',
}

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString() : '—')

function tokenClass(t: FamilyToken) {
  if (!t.revokedReason) return 'chip chip-active'
  return `chip chip-${t.revokedReason.toLowerCase()}`
}

export function SessionsTable() {
  const [families, setFamilies] = useState<SessionFamily[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    let cancelled = false
    api
      .listSessions()
      .then((rows) => {
        if (cancelled) return
        setFamilies(rows)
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

  async function revoke(familyId: string) {
    await api.revokeSession(familyId).catch((err) => setError(String(err)))
    reload()
  }

  return (
    <section className="card">
      <h2>Sesiones (familias de refresh tokens)</h2>
      <p className="hint">
        Cada login crea una familia; cada refresh agrega un eslabón y retira el anterior (<span className="chip chip-rotated">rotado</span>
        ). Si un eslabón retirado vuelve a usarse, toda la familia se revoca (<span className="chip chip-reuse_detected">reuse</span>). En la
        DB solo hay hashes.
      </p>
      {error && <p className="error">{error}</p>}
      <table className="families">
        <thead>
          <tr>
            <th>usuario</th>
            <th>inicio</th>
            <th>estado</th>
            <th>cadena de tokens (más viejo → más nuevo)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {families.map((f) => (
            <tr key={f.familyId}>
              <td>
                {f.userEmail}
                <div className="muted mono-small">{f.familyId.slice(0, 8)}</div>
              </td>
              <td>
                {fmt(f.createdAt)}
                <div className="muted mono-small">v{f.tokenVersion}</div>
              </td>
              <td>
                <span className={`state state-${f.status.toLowerCase()}`}>{STATUS_LABEL[f.status]}</span>
              </td>
              <td>
                <div className="chain">
                  {f.tokens.map((t) => (
                    <span
                      key={t.id}
                      className={tokenClass(t)}
                      title={`#${t.id} · hash ${t.tokenHashPreview} · creado ${fmt(t.createdAt)}${t.revokedReason ? ` · ${t.revokedReason}` : ' · activo'}`}
                    >
                      #{t.id}
                    </span>
                  ))}
                </div>
              </td>
              <td>
                {f.status === 'ACTIVE' && (
                  <button className="small" onClick={() => void revoke(f.familyId)}>
                    revocar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="ghost small" onClick={reload}>
        recargar
      </button>
    </section>
  )
}
