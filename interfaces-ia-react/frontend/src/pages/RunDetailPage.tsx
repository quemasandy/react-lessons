import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { fetchRun } from '../api/client'
import { RunOutput } from '../components/RunOutput'
import { StatusBadge } from '../components/StatusBadge'
import { useRunStream } from '../hooks/useRunStream'
import { formatCost, formatDate, formatDuration, formatTokens } from '../lib/format'

// Detalle de una corrida guardada: encargo, respuesta, tiempos y tokens.
// Si todavía corre, muestra la respuesta en vivo.
export function RunDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const run = useQuery({ queryKey: ['runs', 'detail', id], queryFn: ({ signal }) => fetchRun(id, signal) })

  // Solo se abre el stream si la corrida está en curso.
  const live = useRunStream(run.data?.status === 'running' ? id : null)
  const liveFinished = ['completed', 'cancelled', 'limit', 'failed'].includes(live.status)
  // Cuando la corrida en vivo termina, se vuelve a pedir el detalle ya guardado.
  useEffect(() => {
    if (liveFinished) void queryClient.invalidateQueries({ queryKey: ['runs'] })
  }, [liveFinished, queryClient])

  if (run.isPending) return <p className="empty">Cargando corrida…</p>
  if (run.isError)
    return (
      <p className="error" role="alert">
        {run.error.message} <Link to="/historial">Volver al historial</Link>
      </p>
    )

  const data = run.data
  return (
    <section className="detail" aria-label="Detalle de la corrida">
      <p>
        <Link to="/historial">← Historial</Link>
      </p>

      <header className="output-header">
        <StatusBadge status={data.status} />
        <h2>{data.skill}</h2>
      </header>

      <dl className="facts">
        <div>
          <dt>Fecha</dt>
          <dd>{formatDate(data.createdAt)}</dd>
        </div>
        <div>
          <dt>Modelo</dt>
          <dd>{data.model}</dd>
        </div>
        <div>
          <dt>Duración</dt>
          <dd>{formatDuration(data.durationMs)}</dd>
        </div>
        <div>
          <dt>Tokens</dt>
          <dd>
            {formatTokens(data.totalTokens)}
            {data.usageEstimated && ' (estimados)'}
          </dd>
        </div>
        <div>
          <dt>Costo estimado</dt>
          <dd>{formatCost(data.estimatedCostUsd)}</dd>
        </div>
      </dl>

      <h3>Encargo</h3>
      <div className="output-text box">{data.input}</div>

      <h3>Respuesta</h3>
      {data.status === 'running' ? (
        <RunOutput run={live} skill={data.skill} />
      ) : (
        <div className="output-text box" data-testid="saved-output">
          {data.output || <span className="empty">Sin texto.</span>}
        </div>
      )}

      {data.status === 'interrupted' && (
        <p className="notice">El backend se apagó mientras esta corrida respondía. Se guardó lo que alcanzó a llegar.</p>
      )}
      {data.error && (
        <p className="error" role="alert">
          {data.error}
        </p>
      )}

      <div className="actions">
        {/* Vuelve a la pantalla de lanzar con la misma skill y el mismo encargo ya escritos. */}
        <button type="button" onClick={() => navigate('/', { state: { skill: data.skill, input: data.input } })}>
          Volver a lanzar
        </button>
      </div>
    </section>
  )
}
