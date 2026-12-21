import { Heart } from 'lucide-react'
import { useFavorites } from './store'
import type { Product } from '../product/model'

export function Favorite({ product }: { product: Product }) {
  // El selector devuelve un booleano. Las otras tarjetas no necesitan
  // renderizarse cuando cambia la lista pero su propio valor sigue igual.
  const saved = useFavorites((state) => state.ids.includes(product.id))
  const toggle = useFavorites((state) => state.toggle)
  return (
    <button
      type="button"
      className="heart icon"
      onClick={() => toggle(product.id)}
      aria-pressed={saved}
      aria-label={`Save ${product.name}`}
    >
      <Heart fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
