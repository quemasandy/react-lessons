// Rol: tabla de claims del JWT con su significado en lenguaje humano.
// Capa: componente de React (presentacional).
// 06: los claims vienen del body de login/refresh (el servidor los copia); el JWT en sí es inaccesible para JS.
import type { JwtPayload } from '../../lib/jwt'
import { formatEpoch } from '../../lib/format'

const CLAIM_DOCS: Record<string, string> = {
  sub: 'Subject: a quién representa el token (id del usuario).',
  email: 'Claim propio. Comodidad para la UI; no se usa para autorizar.',
  role: 'Claim propio. El servidor lo usa para autorizar SIN mirar la DB.',
  tokenVersion: 'Claim propio. Se compara con user.tokenVersion en CADA request: si no coincide, 401.',
  iat: 'Issued At: cuándo se firmó. 04: si es anterior al corte global, el servidor lo rechaza aunque no haya expirado.',
  exp: 'Expiration: después de este instante el servidor lo rechaza.',
  jti: 'JWT ID: identificador único de ESTE token. 05: el servidor puede revocarlo solo a él (denylist) hasta su exp.',
}

export function ClaimsTable({ payload }: { payload: JwtPayload }) {
  return (
    <section className="card">
      <h2>Claims</h2>
      <table className="claims">
        <thead>
          <tr>
            <th>Claim</th>
            <th>Valor</th>
            <th>Qué significa</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(payload).map(([key, value]) => (
            <tr key={key}>
              <td>
                <code>{key}</code>
              </td>
              <td>
                <code>{String(value)}</code>
                {(key === 'iat' || key === 'exp') && typeof value === 'number' && (
                  <div className="muted">{formatEpoch(value)}</div>
                )}
              </td>
              <td className="muted">{CLAIM_DOCS[key] ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
