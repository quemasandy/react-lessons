// Rol: muestra el estado del refresh token (que vive en una cookie httpOnly), su vencimiento y permite refrescar.
// Capa: componente de React.
import { useState } from 'react'
import { refreshAccessToken } from '../../api/client'
import { addLog } from '../../api/requestLog'

interface Props {
  refreshExpiresAt: string | null
  rotations: number
}

export function RefreshTokenCard({ refreshExpiresAt, rotations }: Props) {
  const [busy, setBusy] = useState(false)

  async function refreshNow() {
    setBusy(true)
    addLog({ tone: 'info', label: 'INFO', note: 'Refresh manual: el servidor responderá con Set-Cookie' })
    await refreshAccessToken()
    setBusy(false)
  }

  return (
    <section className="card">
      <h2>Refresh token</h2>
      <p className="hint">
        Vive en la cookie <code>refresh_token</code>: <strong>httpOnly</strong> (este JavaScript no puede leerla),{' '}
        <strong>SameSite=Strict</strong> y <code>Path=/api/auth</code> (el navegador solo la manda a los endpoints de auth).
      </p>
      <pre className="jwt-raw">
        <span className="muted">•••••••• (invisible para JS: míralo en DevTools → Application → Cookies)</span>
      </pre>
      <p className="hint">
        Rotado <strong>{rotations}</strong> {rotations === 1 ? 'vez' : 'veces'}. Cada refresh lo reemplaza con <code>Set-Cookie</code>.
        Expira: {refreshExpiresAt ? new Date(refreshExpiresAt).toLocaleString() : '—'}.
      </p>
      <button onClick={() => void refreshNow()} disabled={busy}>
        {busy ? 'Refrescando…' : 'Refrescar ahora'}
      </button>
    </section>
  )
}
