import { useState } from 'react'
import { usd } from '../product/model'

function Tally({ name }: { name: string }) {
  const [bags, setBags] = useState(1)
  const [captured, setCaptured] = useState(1)
  // El handler ve las bolsas de este render. Encolar tres reemplazos por el
  // mismo valor contrasta con encadenar tres funciones sobre la cola pendiente.
  function replace() {
    setBags(bags + 1)
    setBags(bags + 1)
    setBags(bags + 1)
  }
  function increment() {
    for (let i = 0; i < 3; i++) setBags((previous) => previous + 1)
  }
  return (
    <div className="stack">
      <h3>
        {name} · {bags} {bags === 1 ? 'bolsa' : 'bolsas'}
      </h3>
      <div className="lab-actions">
        <button onClick={replace}>3 reemplazos</button>
        <button onClick={increment}>3 funciones</button>
        <button onClick={() => setCaptured(bags)}>Sincronizar copia</button>
      </div>
      <output>
        Derivado {usd(2200 * bags)} · Última copia {usd(2200 * captured)}
      </output>
    </div>
  )
}
export default function Snapshot() {
  const [origin, setOrigin] = useState('Loja')
  return (
    <>
      <Tally name={origin} key={origin} />
      <button onClick={() => setOrigin(origin === 'Loja' ? 'Quito' : 'Loja')}>
        Cambiar lote y reiniciar
      </button>
    </>
  )
}
