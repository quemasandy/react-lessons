import { useId, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useTheme } from '@/hooks/theme'
import { useFavorites } from '../wishlist/store'

const route = getRouteApi('/learning')
export default function Owners() {
  const [local, setLocal] = useState('')
  const id = useId()
  const { origin } = route.useSearch()
  const navigate = route.useNavigate()
  const theme = useTheme()
  const saved = useFavorites((state) => state.ids.length)
  const toggle = useFavorites((state) => state.toggle)
  return (
    <div className="stack">
      <label htmlFor={id}>Controlado · {local || 'vacío'}</label>
      <input
        id={id}
        className="field-control"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
      />
      <form
        key={origin}
        onSubmit={(e) => {
          e.preventDefault()
          const value = String(new FormData(e.currentTarget).get('origin'))
          void navigate({
            search: (previous) => ({ ...previous, origin: value || undefined }),
            resetScroll: false,
          })
        }}
      >
        <label>
          No controlado
          <input className="field-control" name="origin" defaultValue={origin} placeholder="Loja" />
        </label>
        <button type="submit">Guardar en URL</button>
      </form>
      <p>URL · {origin || 'sin región'}</p>
      <button onClick={theme.toggle}>Context · Tema {theme.dark ? 'oscuro' : 'claro'}</button>
      <button onClick={() => toggle('alto-loja')}>
        Zustand · Alternar Alto Loja ({saved} favoritos)
      </button>
    </div>
  )
}
