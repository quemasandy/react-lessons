// Tipo de cualquier contenido que React puede dibujar.
import type { ReactNode } from 'react'

// Props del mensaje de estado.
type StateMessageProps = {
  // Variante: carga, error o vacío.
  kind: 'loading' | 'error' | 'empty'
  // Título del mensaje.
  title: string
  // Texto de apoyo.
  children?: ReactNode
  // Acción opcional, como un botón de reintento.
  action?: ReactNode
// Cierre de las props.
}

// Mensaje para los estados sin datos que mostrar.
export function StateMessage({ kind, title, children, action }: StateMessageProps) {
  // El error se anuncia de inmediato; carga y vacío se anuncian con cortesía.
  const role = kind === 'error' ? 'alert' : 'status'
  // Marcado.
  return (
    // Caja centrada con la clase de su variante.
    <div className={`state-message state-message--${kind}`} role={role}>
      {/* Indicador giratorio solo en la carga; es decorativo. */}
      {kind === 'loading' && <span className="state-message__spinner" aria-hidden="true" />}
      {/* Título. */}
      <p className="state-message__title">{title}</p>
      {/* Texto de apoyo. */}
      {children && <div className="state-message__body">{children}</div>}
      {/* Acción. */}
      {action}
    {/* Cierre de la caja. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de StateMessage.
}
