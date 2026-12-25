// Rol: botones que llaman a endpoints protegidos y muestran la respuesta (incluida la comparación token vs DB).
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type MeResponse } from '../../api/endpoints'
import { ApiError } from '../../api/client'

type ProbeResult = { title: string; ok: boolean; body: unknown }

const AUTO_PROBE_MS = 15_000

export function Probes() {
  const [result, setResult] = useState<ProbeResult | null>(null)
  const [me, setMe] = useState<MeResponse | null>(null)
  const [autoProbe, setAutoProbe] = useState(false)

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

  // Tres requests a la vez: si el token está vencido, las tres reciben 401 pero solo hay UN refresh.
  function runParallel() {
    void run('3 requests en paralelo', () => Promise.all([api.ping(), api.ping(), api.me()]))
  }

  useEffect(() => {
    if (!autoProbe) return
    // Llamar a /lab/ping periódicamente permite ver el ciclo 200 → 401 → REFRESH → RETRY sin hacer clic.
    const id = setInterval(() => void api.ping().catch(() => undefined), AUTO_PROBE_MS)
    return () => clearInterval(id)
  }, [autoProbe])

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
        <button className="ghost" onClick={runParallel}>
          3 en paralelo
        </button>
      </div>
      <label className="toggle">
        <input type="checkbox" checked={autoProbe} onChange={(e) => setAutoProbe(e.target.checked)} />
        Sonda automática: <code>GET /lab/ping</code> cada {AUTO_PROBE_MS / 1000}s
      </label>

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
          <div>
            <span className="muted">tokenVersion en el token</span>
            <strong>{me.fromToken.tokenVersion}</strong>
          </div>
          <div>
            <span className="muted">tokenVersion en la DB</span>
            <strong>{me.fromDatabase?.tokenVersion ?? '—'}</strong>
          </div>
          <div>
            <span className="muted">iat del token</span>
            <strong>{new Date(me.fromToken.iat * 1000).toLocaleTimeString()}</strong>
          </div>
          <div>
            <span className="muted">Corte global (access)</span>
            <strong>
              {me.globalCutoff.accessTokensValidAfter
                ? new Date(me.globalCutoff.accessTokensValidAfter).toLocaleTimeString()
                : 'sin corte'}
            </strong>
          </div>
          <p>
            {me.inSync
              ? 'Sincronizados.'
              : 'DESINCRONIZADOS: el rol del token vale hasta que expire; una tokenVersion distinta el servidor la rechaza al instante.'}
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
