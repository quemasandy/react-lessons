import type { RunState } from '../hooks/useRunStream'
import { formatCost, formatDuration, formatTokens } from '../lib/format'
import { StatusBadge } from './StatusBadge'

interface Props {
  run: RunState
  skill: string | null
}

// La respuesta en vivo: estado, texto que va llegando y datos al terminar.
export function RunOutput({ run, skill }: Props) {
  if (run.status === 'idle') {
    return <p className="empty">Elige una skill, escribe tu encargo y lánzala para ver la respuesta aquí.</p>
  }

  return (
    <section className="output" aria-label="Respuesta">
      <header className="output-header">
        <StatusBadge status={run.status} />
        <span className="meta">
          {skill}
          {run.model && ` · ${run.model}`}
        </span>
      </header>

      {/* Aviso cuando responde el proveedor de prueba, para no confundirlo con NVIDIA. */}
      {run.provider === 'fake' && (
        <p className="notice">
          Respuesta de prueba: el backend no tiene clave de NVIDIA. Ponla en <code>backend/.env</code> para
          usar el modelo real.
        </p>
      )}

      {/* aria-live anuncia el texto nuevo a los lectores de pantalla sin interrumpir. */}
      <div className="output-text" aria-live="polite" data-testid="output-text">
        {run.text}
        {run.status === 'streaming' && <span className="cursor" aria-hidden="true" />}
      </div>

      {run.status === 'limit' && (
        <p className="notice">
          La respuesta se cortó al llegar al tope de tokens por corrida (<code>RUN_MAX_OUTPUT_TOKENS</code>).
        </p>
      )}

      {run.error && (
        <p className="error" role="alert">
          {run.error}
        </p>
      )}

      {run.durationMs !== null && <RunFooter run={run} />}
    </section>
  )
}

// Duración, tokens y costo al terminar.
function RunFooter({ run }: { run: RunState }) {
  const parts = [formatDuration(run.durationMs)]
  if (run.usage) {
    const estimated = run.usageEstimated ? ' estimados' : ''
    parts.push(
      `${formatTokens(run.usage.totalTokens)} tokens${estimated} (${formatTokens(run.usage.promptTokens)} de entrada, ${formatTokens(run.usage.completionTokens)} de salida)`,
    )
  }
  parts.push(`costo estimado ${formatCost(run.estimatedCostUsd)}`)
  return <footer className="output-footer">{parts.join(' · ')}</footer>
}
