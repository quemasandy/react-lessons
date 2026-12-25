// Rol: muestra el estado del canal SSE y los avisos "refresca ahora" que llegaron del servidor.
// Capa: componente de React (lee channelStore).
import { channelStore, type ChannelStatus } from '../../api/serverEvents'
import { useStore } from '../../lib/store'
import { useNow } from '../../hooks/useNow'

const STATUS_LABEL: Record<ChannelStatus, string> = {
  off: 'apagado',
  connecting: 'conectando…',
  open: 'conectado',
  reconnecting: 'reconectando…',
}

export function PushChannelCard() {
  const { status, connectionId, closesAt, events } = useStore(channelStore)
  const now = useNow()
  const secondsLeft = closesAt ? Math.max(0, Math.ceil((new Date(closesAt).getTime() - now) / 1000)) : null

  return (
    <section className="card">
      <h2>Canal push (SSE)</h2>
      <p className="hint">
        Una conexión <code>GET /api/events</code> que no termina. Cuando algo cambia en el servidor (tu rol, tus sesiones, un corte
        global), llega <code>refresh</code> y esta pestaña refresca sin esperar a que el token expire.
      </p>
      <div className="push-status">
        <span className={`state push-${status}`}>{STATUS_LABEL[status]}</span>
        {connectionId && <code className="muted">conexión {connectionId.slice(0, 8)}</code>}
        {secondsLeft !== null && status === 'open' && (
          <span className="muted">el servidor la cierra en {secondsLeft}s (vence el token que la abrió)</span>
        )}
      </div>
      {events.length > 0 ? (
        <ul className="push-events">
          {events.map((e) => (
            <li key={e.id}>
              <span className="muted">{e.at.toLocaleTimeString()}</span> <strong>{e.reason}</strong>
              {e.delayMs > 0 && <span className="muted"> · jitter {e.delayMs} ms</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">Sin avisos todavía. Prueba: desde otra ventana, como admin, cambia el rol de este usuario.</p>
      )}
    </section>
  )
}
