// Rol: pantalla principal del laboratorio: compone claims, expiración, refresh token, canal push, sondas y laboratorio XSS.
// Capa: componente de React (contenedor).
// 06: ya no hay inspector del JWT crudo: el token vive en una cookie httpOnly y este código no puede leerlo.
import { useSession } from '../../hooks/useSession'
import { ClaimsTable } from './ClaimsTable'
import { ExpiryCountdown } from './ExpiryCountdown'
import { Probes } from './Probes'
import { RefreshTokenCard } from './RefreshTokenCard'
import { XssLab } from './XssLab'
import { PushChannelCard } from './PushChannelCard'

export function TokenLab() {
  const { claims, refreshExpiresAt, rotations } = useSession()
  if (!claims) return <p className="muted">Sin sesión.</p>
  const { iat, exp } = claims

  return (
    <div className="stack">
      <div className="two-cols tight">
        {typeof iat === 'number' && typeof exp === 'number' && <ExpiryCountdown iat={iat} exp={exp} />}
        <RefreshTokenCard refreshExpiresAt={refreshExpiresAt} rotations={rotations} />
      </div>
      <PushChannelCard />
      <Probes />
      <XssLab />
      <ClaimsTable payload={claims} />
    </div>
  )
}
