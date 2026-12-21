// Rol: tarjeta del panel de admin para el corte global ("deployamos un fix, todos deben refrescar").
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type CutoffMode, type GlobalCutoff } from '../api/endpoints'
import { ApiError } from '../api/client'

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : 'sin corte')

const CONFIRM: Record<CutoffMode, string> = {
  REFRESH: 'Todos los access tokens actuales (incluido el tuyo) dejarán de valer. Los clientes refrescarán solos. ¿Seguir?',
  LOGIN: 'TODAS las sesiones (incluida la tuya) terminan: todos deberán volver a escribir su contraseña. ¿Seguir?',
}

export function GlobalCutoffCard() {
  const [cutoff, setCutoff] = useState<GlobalCutoff | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .getGlobalCutoff()
      .then((c) => !cancelled && setCutoff(c))
      .catch((err) => !cancelled && setError(err instanceof ApiError ? err.message : String(err)))
    return () => {
      cancelled = true
    }
  }, [])

  async function cut(mode: CutoffMode) {
    if (!window.confirm(CONFIRM[mode])) return
    try {
      setCutoff(await api.setGlobalCutoff(mode))
      setError(null)
      // Esta request usa el token que acaba de quedar viejo: en el log se ve 401 → REFRESH → RETRY (o FIN si fue duro).
      await api.getGlobalCutoff()
    } catch (err) {
      setError(err instanceof ApiError ? `${err.status} ${err.code ?? ''}: ${err.message}` : String(err))
    }
  }

  return (
    <section className="card">
      <h2>Corte global</h2>
      <p className="hint">
        Afecta a <strong>todos</strong> los usuarios a la vez. El servidor compara el <code>iat</code> de cada access token contra
        la fecha de corte (en memoria, sin ir a la DB).
      </p>
      {error && <p className="error">{error}</p>}
      <dl className="cutoff">
        <dt>Access tokens válidos desde</dt>
        <dd>{fmt(cutoff?.accessTokensValidAfter ?? null)}</dd>
        <dt>Sesiones (refresh tokens) válidas desde</dt>
        <dd>{fmt(cutoff?.sessionsValidAfter ?? null)}</dd>
      </dl>
      <div className="buttons">
        <button className="danger" onClick={() => void cut('REFRESH')}>
          Todos deben refrescar
        </button>
        <button className="danger" onClick={() => void cut('LOGIN')}>
          Todos deben volver a iniciar sesión
        </button>
      </div>
    </section>
  )
}
