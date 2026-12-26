import type { RunState } from '../hooks/useRunStream'

// Texto que se muestra para cada estado de la corrida.
const STATUS_LABEL: Record<RunState['status'], string> = {
  idle: 'Sin corrida',
  connecting: 'Conectando…',
  streaming: 'Respondiendo…',
  completed: 'Terminado',
  cancelled: 'Detenido',
  failed: 'Falló',
}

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
        <span className={`status status-${run.status}`}>{STATUS_LABEL[run.status]}</span>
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

      {run.error && (
        <p className="error" role="alert">
          {run.error}
        </p>
      )}

      {run.durationMs !== null && (
        <footer className="output-footer">
          {(run.durationMs / 1000).toFixed(1)} s
          {run.usage && ` · ${run.usage.totalTokens} tokens (${run.usage.promptTokens} de entrada, ${run.usage.completionTokens} de salida)`}
        </footer>
      )}
    </section>
  )
}
