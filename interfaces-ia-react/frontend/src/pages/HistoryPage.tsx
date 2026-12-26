import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { fetchRuns } from '../api/client'
import { StatusBadge } from '../components/StatusBadge'
import { formatCost, formatDate, formatDuration, formatTokens } from '../lib/format'

// Corridas por página.
const PAGE_SIZE = 20

// Historial: todas las corridas guardadas, de la más nueva a la más vieja.
export function HistoryPage() {
  const [offset, setOffset] = useState(0)
  const runs = useQuery({
    // La página forma parte de la clave: cada página se cachea por separado.
    queryKey: ['runs', offset],
    queryFn: ({ signal }) => fetchRuns(PAGE_SIZE, offset, signal),
    // Mientras llega la página nueva, se sigue viendo la anterior en lugar de un "cargando".
    placeholderData: keepPreviousData,
  })

  if (runs.isPending) return <p className="empty">Cargando historial…</p>
  if (runs.isError)
    return (
      <p className="error" role="alert">
        No se pudo cargar el historial: {runs.error.message}
      </p>
    )

  const { items, total } = runs.data
  if (total === 0) {
    return (
      <p className="empty">
        Todavía no hay corridas. <Link to="/">Lanza la primera</Link>.
      </p>
    )
  }

  return (
    <section aria-label="Historial">
      <p className="hint">
        {total} {total === 1 ? 'corrida guardada' : 'corridas guardadas'}.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Skill</th>
              <th>Encargo</th>
              <th>Estado</th>
              <th className="num">Duración</th>
              <th className="num">Tokens</th>
              <th className="num">Costo</th>
            </tr>
          </thead>
          <tbody>
            {items.map((run) => (
              <tr key={run.id}>
                <td>
                  <Link to={`/historial/${run.id}`}>{formatDate(run.createdAt)}</Link>
                </td>
                <td>{run.skill}</td>
                <td className="preview">{run.inputPreview}</td>
                <td>
                  <StatusBadge status={run.status} />
                </td>
                <td className="num">{formatDuration(run.durationMs)}</td>
                <td className="num">{formatTokens(run.totalTokens)}</td>
                <td className="num">{formatCost(run.estimatedCostUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="actions">
        <button type="button" className="secondary" disabled={offset === 0} onClick={() => setOffset(offset - PAGE_SIZE)}>
          Anteriores
        </button>
        <button
          type="button"
          className="secondary"
          disabled={offset + PAGE_SIZE >= total}
          onClick={() => setOffset(offset + PAGE_SIZE)}
        >
          Siguientes
        </button>
      </div>
    </section>
  )
}
