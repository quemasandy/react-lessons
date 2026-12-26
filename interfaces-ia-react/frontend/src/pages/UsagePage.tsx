import { useQuery } from '@tanstack/react-query'
import { fetchUsage } from '../api/client'
import { formatCost, formatTokens } from '../lib/format'

// Control de costo: lo usado hoy frente al tope, los últimos 14 días y el gasto por skill.
export function UsagePage() {
  const usage = useQuery({ queryKey: ['usage'], queryFn: ({ signal }) => fetchUsage(signal) })

  if (usage.isPending) return <p className="empty">Cargando costo…</p>
  if (usage.isError)
    return (
      <p className="error" role="alert">
        No se pudo cargar el costo: {usage.error.message}
      </p>
    )

  const data = usage.data
  const hasBudget = data.dailyTokenBudget > 0
  // Porcentaje del tope usado hoy, sin pasar de 100 para la barra.
  const percent = hasBudget ? Math.min(100, Math.round((data.today.totalTokens / data.dailyTokenBudget) * 100)) : 0
  // El día con más tokens marca el 100 % de las barras.
  const maxDay = Math.max(1, ...data.byDay.map((d) => d.totalTokens))
  const free = data.prices.inputPerMillionUsd === 0 && data.prices.outputPerMillionUsd === 0

  return (
    <section className="usage" aria-label="Costo">
      <div className="cards">
        <div className="card">
          <span className="card-label">Tokens hoy</span>
          <span className="card-value">{formatTokens(data.today.totalTokens)}</span>
        </div>
        <div className="card">
          <span className="card-label">Corridas hoy</span>
          <span className="card-value">{data.today.runs}</span>
        </div>
        <div className="card">
          <span className="card-label">Costo estimado hoy</span>
          <span className="card-value">{formatCost(data.today.estimatedCostUsd)}</span>
        </div>
      </div>

      <h2>Tope diario</h2>
      {hasBudget ? (
        <>
          {/* progressbar con su valor, para que los lectores de pantalla lo lean. */}
          <div
            className={`progress progress-${data.budgetState}`}
            role="progressbar"
            aria-label="Tokens usados hoy"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="hint">
            {formatTokens(data.today.totalTokens)} de {formatTokens(data.dailyTokenBudget)} tokens ({percent} %).
            {data.budgetState === 'over' && ' Se alcanzó el tope: no se pueden lanzar más corridas hoy.'}
            {data.budgetState === 'near' && ' Falta poco para el tope.'}
          </p>
        </>
      ) : (
        <p className="hint">Sin tope diario. Se configura con DAILY_TOKEN_BUDGET en backend/.env.</p>
      )}
      <p className="hint">
        Cada corrida puede devolver hasta {formatTokens(data.runMaxOutputTokens)} tokens (RUN_MAX_OUTPUT_TOKENS).
      </p>

      <h2>Últimos 14 días</h2>
      <ol className="bars" aria-label="Tokens por día">
        {data.byDay.map((day) => (
          <li key={day.day} title={`${day.day}: ${formatTokens(day.totalTokens)} tokens en ${day.runs} corridas`}>
            <span className="bar" style={{ height: `${(day.totalTokens / maxDay) * 100}%` }} />
            <span className="bar-label">{day.day.slice(8)}</span>
          </li>
        ))}
      </ol>

      <h2>Por skill</h2>
      {data.bySkill.length === 0 ? (
        <p className="empty">Todavía no hay corridas en estos 14 días.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Skill</th>
                <th className="num">Corridas</th>
                <th className="num">Tokens</th>
                <th className="num">Costo</th>
              </tr>
            </thead>
            <tbody>
              {data.bySkill.map((row) => (
                <tr key={row.skill}>
                  <td>{row.skill}</td>
                  <td className="num">{row.runs}</td>
                  <td className="num">{formatTokens(row.totalTokens)}</td>
                  <td className="num">{formatCost(row.estimatedCostUsd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">
        {free
          ? 'Los precios están en 0 porque el plan gratuito de NVIDIA no cobra. Si usas otro proveedor, pon sus precios en PRICE_INPUT_PER_MILLION_USD y PRICE_OUTPUT_PER_MILLION_USD.'
          : `Precios: ${data.prices.inputPerMillionUsd} USD por millón de tokens de entrada y ${data.prices.outputPerMillionUsd} USD por millón de salida.`}
      </p>
    </section>
  )
}
