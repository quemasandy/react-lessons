import {
  memo,
  Profiler,
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react'

// La directiva "use no memo" aísla la variante manual del compilador.
// La lista artificial amplifica el coste para poder observarlo en DevTools.
const lots = Array.from({ length: 15000 }, (_, i) => ['Loja', 'Quito', 'Manabí'][i % 3] + ' ' + i)
function results(term: string, descending: boolean) {
  const found = lots.filter((name) => name.toLowerCase().includes(term.toLowerCase())).sort()
  return (descending ? found.reverse() : found).slice(0, 50)
}
const Pick = memo(function Pick({ name, pick }: { name: string; pick: (name: string) => void }) {
  return <button onClick={() => pick(name)}>{name}</button>
})
function Manual({ term, descending }: { term: string; descending: boolean }) {
  'use no memo'
  const [chosen, setChosen] = useState('')
  const matches = useMemo(() => results(term, descending), [term, descending])
  const pick = useCallback((name: string) => setChosen(name), [])
  return (
    <div>
      Manual · {chosen}
      <div className="sample-list">
        {matches.map((name) => (
          <Pick key={name} name={name} pick={pick} />
        ))}
      </div>
    </div>
  )
}
function Compiled({ term, descending }: { term: string; descending: boolean }) {
  const [chosen, setChosen] = useState('')
  return (
    <div>
      Compiler · {chosen}
      <div className="sample-list">
        {results(term, descending).map((name) => (
          <button key={name} onClick={() => setChosen(name)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
export default function Concurrent() {
  const [text, setText] = useState('')
  // El input responde con text en el render urgente. La lista puede seguir
  // mostrando el valor anterior mientras React prepara el siguiente resultado.
  // Aplazar la vista no reduce por sí solo la frecuencia de peticiones HTTP.
  const deferred = useDeferredValue(text)
  const [pending, startTransition] = useTransition()
  const [descending, setDescending] = useState(false)
  const log = useRef<HTMLOutputElement>(null)
  return (
    <div className="stack">
      <label>
        Filtra 15 000 lotes
        <input className="field-control" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button onClick={() => startTransition(() => setDescending(!descending))}>
        Invertir orden
      </button>
      <output ref={log}>Mide con el build de desarrollo</output>
      <Profiler
        id="lots"
        onRender={(_, phase, duration) => {
          if (log.current) log.current.textContent = `${phase} · ${duration.toFixed(2)} ms`
        }}
      >
        <div className="field-grid" aria-busy={pending || deferred !== text}>
          <Manual term={deferred} descending={descending} />
          <Compiled term={deferred} descending={descending} />
        </div>
      </Profiler>
    </div>
  )
}
