// Rol: muestra el JWT crudo coloreado por partes y su header/payload decodificados.
// Capa: componente de React (presentacional).
import type { DecodedJwt } from '../../lib/jwt'

export function JwtInspector({ token, decoded }: { token: string; decoded: DecodedJwt }) {
  const [h, p, s] = decoded.parts
  return (
    <section className="card">
      <h2>Access token</h2>
      <p className="hint">
        Tres partes separadas por puntos: <span className="jwt-h">header</span>.<span className="jwt-p">payload</span>.
        <span className="jwt-s">firma</span>. Las dos primeras son solo base64url: cualquiera puede leerlas.
      </p>
      <pre className="jwt-raw" title={`${token.length} caracteres`}>
        <span className="jwt-h">{h}</span>.<span className="jwt-p">{p}</span>.<span className="jwt-s">{s}</span>
      </pre>
      <div className="two-cols">
        <div>
          <h3>Header</h3>
          <pre className="json">{JSON.stringify(decoded.header, null, 2)}</pre>
        </div>
        <div>
          <h3>Payload</h3>
          <pre className="json">{JSON.stringify(decoded.payload, null, 2)}</pre>
        </div>
      </div>
    </section>
  )
}
