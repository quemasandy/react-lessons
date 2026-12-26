import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchAuditLog, fetchAuditLogs } from '../api/client'

// Bitácora de pstack: las decisiones que dejó un agente, con su razón y su evidencia.
export function AuditPage() {
  const logs = useQuery({ queryKey: ['audit-logs'], queryFn: ({ signal }) => fetchAuditLogs(signal) })
  const [selected, setSelected] = useState<string | null>(null)
  const [onlyMissing, setOnlyMissing] = useState(false)
  // Sin elección, se muestra la primera bitácora encontrada.
  const logId = selected ?? logs.data?.[0]?.id ?? null
  const log = useQuery({
    queryKey: ['audit-logs', logId],
    queryFn: ({ signal }) => fetchAuditLog(logId!, signal),
    // No se pide nada hasta saber qué bitácora mostrar.
    enabled: logId !== null,
  })

  if (logs.isPending) return <p className="empty">Buscando bitácoras…</p>
  if (logs.isError)
    return (
      <p className="error" role="alert">
        No se pudieron leer las bitácoras: {logs.error.message}
      </p>
    )
  if (logs.data.length === 0) {
    return (
      <p className="empty">
        No hay bitácoras. Pon las carpetas de tus proyectos en PSTACK_AUDIT_DIRS dentro de backend/.env.
      </p>
    )
  }

  const entries = log.data?.entries.filter((e) => !onlyMissing || e.missingEvidence) ?? []

  return (
    <section aria-label="Bitácora">
      <p className="hint">
        pstack anota cada decisión con su razón y la evidencia que la respalda. Una decisión sin evidencia es algo
        que el agente dice, no algo que se comprobó.
      </p>

      <div className="field">
        <label htmlFor="log">Bitácora</label>
        <select id="log" value={logId ?? ''} onChange={(e) => setSelected(e.target.value)}>
          {logs.data.map((l) => (
            <option key={l.id} value={l.id}>
              {l.project} / {l.file} ({l.rows} filas
              {l.missingEvidence > 0 ? `, ${l.missingEvidence} sin evidencia` : ''})
            </option>
          ))}
        </select>
      </div>

      <label className="checkbox">
        <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
        Mostrar solo las decisiones sin evidencia
      </label>

      {log.isError && (
        <p className="error" role="alert">
          {log.error.message}
        </p>
      )}

      <ol className="timeline">
        {entries.map((entry, index) => (
          <li key={`${entry.ts}-${index}`} className={entry.missingEvidence ? 'missing' : undefined}>
            <div className="timeline-head">
              <span className="phase">{entry.phase || 'sin fase'}</span>
              <time>{entry.ts}</time>
              {entry.missingEvidence && <span className="status status-failed">Sin evidencia</span>}
            </div>
            <p className="decision">{entry.decision}</p>
            {entry.why && <p className="hint">Por qué: {entry.why}</p>}
            <p className="hint">
              Evidencia: {entry.evidence ? <code>{entry.evidence}</code> : 'ninguna'} · Resultado: {entry.result || '—'}
            </p>
          </li>
        ))}
      </ol>
      {log.data && entries.length === 0 && <p className="empty">No hay decisiones sin evidencia en esta bitácora.</p>}
    </section>
  )
}
