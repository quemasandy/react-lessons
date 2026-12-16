// Rol: botones que llaman a endpoints protegidos y muestran la respuesta (incluida la comparación token vs DB).
// Capa: componente de React.
import { useState } from 'react'
import { api, type MeResponse } from '../../api/endpoints'
import { ApiError } from '../../api/client'

type ProbeResult = { title: string; ok: boolean; body: unknown }

export function Probes() {
  const [result, setResult] = useState<ProbeResult | null>(null)
  const [me, setMe] = useState<MeResponse | null>(null)

  async function run(title: string, fn: () => Promise<unknown>) {
    try {
      const body = await fn()
      setResult({ title, ok: true, body })
      return body
    } catch (err) {
      const body = err instanceof ApiError ? { status: err.status, code: err.code, message: err.message } : String(err)
      setResult({ title, ok: false, body })
      return null
    }
  }

  return (
    <section className="card">
      <h2>Sondas</h2>
      <p className="hint">Cada botón hace una request real con el token actual. Mira el log para ver el status.</p>
      <div className="buttons">
        <button onClick={() => void run('GET /lab/ping', api.ping)}>GET /lab/ping</button>
        <button onClick={() => void run('GET /lab/admin-report', api.adminReport)}>GET /lab/admin-report (ADMIN)</button>
        <button onClick={async () => setMe((await run('GET /auth/me', api.me)) as MeResponse | null)}>
          GET /auth/me (token vs DB)
        </button>
      </div>

      {me && (
        <div className={`sync ${me.inSync ? 'in-sync' : 'out-of-sync'}`}>
          <div>
            <span className="muted">Rol en el token</span>
            <strong>{me.fromToken.role}</strong>
          </div>
          <div>
            <span className="muted">Rol en la DB</span>
            <strong>{me.fromDatabase?.role ?? '—'}</strong>
          </div>
          <p>
            {me.inSync
              ? 'Sincronizados.'
              : 'DESINCRONIZADOS: el servidor autoriza con el rol del token, no con el de la DB.'}
          </p>
        </div>
      )}

      {result && (
        <div className={`probe-result ${result.ok ? 'ok' : 'fail'}`}>
          <h3>{result.title}</h3>
          <pre className="json">{JSON.stringify(result.body, null, 2)}</pre>
        </div>
      )}
    </section>
  )
}
