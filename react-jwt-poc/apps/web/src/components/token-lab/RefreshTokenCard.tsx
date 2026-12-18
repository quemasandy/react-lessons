// Rol: muestra el refresh token (opaco), su vencimiento y permite refrescar a mano.
// Capa: componente de React.
import { useState } from 'react'
import { refreshAccessToken } from '../../api/client'
import { addLog } from '../../api/requestLog'

interface Props {
  refreshToken: string
  refreshExpiresAt: string | null
  rotations: number
}

export function RefreshTokenCard({ refreshToken, refreshExpiresAt, rotations }: Props) {
  const [busy, setBusy] = useState(false)

  async function refreshNow() {
    setBusy(true)
    addLog({ tone: 'info', label: 'INFO', note: 'Refresh manual (sin esperar a que expire el access token)' })
    await refreshAccessToken()
    setBusy(false)
  }

  return (
    <section className="card">
      <h2>Refresh token</h2>
      <p className="hint">
        <strong>Opaco</strong>: 32 bytes aleatorios, no es un JWT y no contiene información. Solo sirve para pedir un access token
        nuevo en <code>POST /auth/refresh</code>. El servidor guarda únicamente su <code>SHA-256</code> (míralo en Admin → Sesiones).
      </p>
      <pre className="jwt-raw">
        <span className="jwt-s">{refreshToken}</span>
      </pre>
      <p className="hint">
        Rotado <strong>{rotations}</strong> {rotations === 1 ? 'vez' : 'veces'} en esta sesión: cada refresh lo cambia por uno nuevo y
        el anterior queda inservible. Expira: {refreshExpiresAt ? new Date(refreshExpiresAt).toLocaleString() : '—'} (rotar no
        alarga la sesión).
      </p>
      <button onClick={() => void refreshNow()} disabled={busy}>
        {busy ? 'Refrescando…' : 'Refrescar ahora'}
      </button>
    </section>
  )
}
