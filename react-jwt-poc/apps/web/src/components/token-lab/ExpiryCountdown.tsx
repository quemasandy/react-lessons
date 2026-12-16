// Rol: cuenta regresiva hasta `exp` y barra con la vida consumida del token.
// Capa: componente de React (usa el hook useNow para re-renderizar cada segundo).
import { useNow } from '../../hooks/useNow'
import { formatDuration } from '../../lib/format'

export function ExpiryCountdown({ iat, exp }: { iat: number; exp: number }) {
  const now = useNow(1000) / 1000
  const remaining = exp - now
  const lifetime = exp - iat
  const consumed = Math.min(100, Math.max(0, ((now - iat) / lifetime) * 100))
  const expired = remaining <= 0

  return (
    <section className="card">
      <h2>Expiración</h2>
      <div className={`countdown ${expired ? 'expired' : remaining < 60 ? 'soon' : ''}`}>
        {expired ? 'EXPIRADO' : formatDuration(remaining)}
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${consumed}%` }} />
      </div>
      <p className="hint">
        Vida total: <strong>{formatDuration(lifetime)}</strong>. Mientras no expire, el servidor lo acepta con los claims que
        tenía al firmarse.{' '}
        {expired
          ? 'Ya expiró: la próxima request recibirá 401 TOKEN_EXPIRED y el cliente refrescará solo.'
          : 'Al expirar, el cliente usará el refresh token para pedir uno nuevo con los permisos actuales de la DB.'}
        {/* El reloj es el del navegador; el que manda es el del servidor (pueden diferir: "clock skew"). */}
      </p>
    </section>
  )
}
