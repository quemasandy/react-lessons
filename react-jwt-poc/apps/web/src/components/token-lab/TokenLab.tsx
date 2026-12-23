// Rol: pantalla principal del laboratorio: compone inspector, claims, expiración, refresh token y sondas.
// Capa: componente de React (contenedor).
import { useSession } from '../../hooks/useSession'
import { JwtInspector } from './JwtInspector'
import { ClaimsTable } from './ClaimsTable'
import { ExpiryCountdown } from './ExpiryCountdown'
import { Probes } from './Probes'
import { RefreshTokenCard } from './RefreshTokenCard'
import { TheftSimulator } from './TheftSimulator'
import { StolenAccessToken } from './StolenAccessToken'

export function TokenLab() {
  const { accessToken, refreshToken, refreshExpiresAt, rotations, decoded } = useSession()
  if (!accessToken || !decoded) return <p className="muted">Sin token.</p>
  const { iat, exp } = decoded.payload

  return (
    <div className="stack">
      <div className="two-cols tight">
        {typeof iat === 'number' && typeof exp === 'number' && <ExpiryCountdown iat={iat} exp={exp} />}
        {refreshToken && <RefreshTokenCard refreshToken={refreshToken} refreshExpiresAt={refreshExpiresAt} rotations={rotations} />}
      </div>
      <Probes />
      <StolenAccessToken />
      <TheftSimulator />
      <JwtInspector token={accessToken} decoded={decoded} />
      <ClaimsTable payload={decoded.payload} />
    </div>
  )
}
