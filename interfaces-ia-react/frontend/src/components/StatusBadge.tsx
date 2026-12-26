import type { RunStatus as SavedStatus } from '../api/types'
import type { RunStatus as LiveStatus } from '../hooks/useRunStream'
import { STATUS_LABEL } from '../lib/format'

// Etiqueta de color con el estado de una corrida, en vivo o guardada.
export function StatusBadge({ status }: { status: LiveStatus | SavedStatus }) {
  return <span className={`status status-${status}`}>{STATUS_LABEL[status]}</span>
}
