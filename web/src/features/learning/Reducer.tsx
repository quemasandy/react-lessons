import { useReducer, useState } from 'react'

type Action = { type: 'add'; coffee: string } | { type: 'clear' }
function reduce(state: string[], action: Action) {
  if (action.type === 'clear') return []
  return state.includes(action.coffee) ? state : [...state, action.coffee]
}
export default function Reducer() {
  const [simple, setSimple] = useState<string[]>([])
  const [list, dispatch] = useReducer(reduce, [])
  return (
    <div className="stack">
      {['Loja', 'Pichincha', 'Manabí'].map((coffee) => (
        <div className="row" key={coffee}>
          <span>{coffee}</span>
          <button
            onClick={() =>
              setSimple((previous) =>
                previous.includes(coffee) ? previous : [...previous, coffee],
              )
            }
          >
            useState
          </button>
          <button onClick={() => dispatch({ type: 'add', coffee })}>dispatch</button>
        </div>
      ))}
      <p>Setter · {simple.join(', ') || 'vacío'}</p>
      <p>Reducer · {list.join(', ') || 'vacío'}</p>
      <button
        onClick={() => {
          setSimple([])
          dispatch({ type: 'clear' })
        }}
      >
        Vaciar listas
      </button>
    </div>
  )
}
