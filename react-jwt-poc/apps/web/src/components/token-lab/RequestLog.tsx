// Rol: panel con el historial de requests (200, 401, 403, login…) en orden inverso.
// Capa: componente de React (lee el store del log).
import { clearLog, requestLogStore } from '../../api/requestLog'
import { formatTime } from '../../lib/format'
import { useStore } from '../../lib/store'

export function RequestLog() {
  const entries = useStore(requestLogStore)
  return (
    <section className="card log">
      <div className="log-header">
        <h2>Log de requests</h2>
        <button className="ghost small" onClick={clearLog}>
          limpiar
        </button>
      </div>
      {entries.length === 0 && <p className="muted">Todavía no hay requests.</p>}
      <ol>
        {entries.map((e) => (
          <li key={e.id} className={`tone-${e.tone}`}>
            <span className="log-time">{formatTime(e.at)}</span>
            <span className="log-label">{e.label}</span>
            <span className="log-body">
              {e.tag && <span className={`log-tag tag-${e.tag.toLowerCase()}`}>{e.tag}</span>}
              {e.method && (
                <code>
                  {e.method} {e.path}
                </code>
              )}
              {e.code && <span className="log-code">{e.code}</span>}
              {e.durationMs !== undefined && <span className="muted"> {e.durationMs}ms</span>}
              {e.note && <div className="muted">{e.note}</div>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
