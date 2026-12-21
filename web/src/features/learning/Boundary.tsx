import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Declarar lazy dentro del render crearía un tipo nuevo en cada evaluación
// y React podría perder el estado del hijo al intentar reconciliarlo.
const OriginNote = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 700))
  return import('./OriginNote')
})
class Catch extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="alert">Falló el lote. Desactiva el error para recuperar la vista.</p>
    ) : (
      this.props.children
    )
  }
}
// La composición deja a la vista elegir el orden sin una larga lista de props.
function Card({ children }: { children: ReactNode }) {
  return <article className="panel">{children}</article>
}
Card.Title = function Title({ children }: { children: ReactNode }) {
  return <h3>{children}</h3>
}

export default function Boundary() {
  const [visible, setVisible] = useState(false)
  const [broken, setBroken] = useState(false)
  return (
    <div className="stack">
      <button onClick={() => setVisible(!visible)}>{visible ? 'Ocultar' : 'Importar'} ficha</button>
      {visible && (
        <>
          <Card>
            <Card.Title>Ficha de origen</Card.Title>
            <Catch key={String(broken)}>
              <Suspense fallback={<p>Cargando módulo…</p>}>
                <OriginNote broken={broken} />
              </Suspense>
            </Catch>
          </Card>
          <button onClick={() => setBroken(!broken)}>
            {broken ? 'Recuperar' : 'Provocar error'}
          </button>
          {createPortal(
            <div className="portal-note" role="status">
              Portal · Ficha activa
            </div>,
            document.body,
          )}
        </>
      )}
    </div>
  )
}
