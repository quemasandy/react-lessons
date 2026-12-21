import { useState } from 'react'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { ShoppingBag, ChevronRight, MapPin } from 'lucide-react'
import { productsQuery, productQuery } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Coffees } from '../catalog/CoffeeCard'
import { Favorite } from '../wishlist/Favorite'
import { useCart } from '../cart/store'
import { remaining } from '../cart/pricing'
import { Quantity } from '../cart/Quantity'
import {
  grinds,
  originPhoto,
  photo,
  priceFor,
  sizes,
  units,
  usd,
  type Grind,
  type Product,
  type Size,
} from './model'

function Options({ product }: { product: Product }) {
  const [size, setSize] = useState<Size>(sizes[0])
  const [grind, setGrind] = useState<Grind>(grinds[0])
  const [quantity, setQuantity] = useState(1)
  const add = useCart((state) => state.add)
  const lines = useCart((state) => state.lines)
  const navigate = useNavigate()
  // No almacenamos el precio ni el límite. Ambos cambian en el mismo render
  // que las decisiones del usuario o la llegada de inventario actualizado.
  const available = Math.floor(remaining(product, lines) / units[size])
  const price = priceFor(product, size) * quantity
  return (
    <div className="options">
      <fieldset>
        <legend>Bag size</legend>
        <div className="choices">
          {sizes.map((item) => (
            <button
              aria-pressed={item === size}
              key={item}
              onClick={() => {
                setSize(item)
                setQuantity(1)
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Grind
        <select value={grind} onChange={(event) => setGrind(event.target.value as Grind)}>
          {grinds.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <div className="row">
        <Quantity value={quantity} max={available} onChange={setQuantity} />
        <b className="price" aria-live="polite">
          {usd(price)}
        </b>
      </div>
      <p>
        {available > 0
          ? `${available} ${available === 1 ? 'bag' : 'bags'} available`
          : product.stock
            ? 'No more available in this size'
            : 'Sold out'}{' '}
        · Demo stock
      </p>
      <div className="flex items-center gap-4">
        <Button
          className="flex-1"
          disabled={quantity > available}
          onClick={() => {
            add({ id: product.id, grind, size, quantity })
            void navigate({ to: '/cart' })
          }}
        >
          <ShoppingBag />
          Add to bag
        </Button>
        <Favorite product={product} />
      </div>
    </div>
  )
}

function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0)
  const images = [
    product.bag,
    originPhoto[product.region],
    product.region === 'Manabí' ? 'farmer' : 'harvest',
  ]
  const labels = [product.name, `${product.region} origin`, 'Coffee harvest']
  return (
    <div className="gallery">
      <img className="main-photo" src={photo(images[active])} alt={labels[active]} />
      <div className="flex gap-3 mt-4">
        {images.map((image, index) => (
          <button
            key={image}
            aria-pressed={active === index}
            aria-label={`Show ${labels[index]}`}
            onClick={() => setActive(index)}
          >
            <img src={photo(image)} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}
const route = getRouteApi('/coffee/$id')
export default function Details() {
  const { id } = route.useParams()
  const { data: product } = useSuspenseQuery(productQuery(id))
  const { data: products } = useQuery(productsQuery)
  const related = products
    ?.filter((other) => other.id !== id)
    .sort((a, b) => Number(b.roast === product.roast) - Number(a.roast === product.roast))
    .slice(0, 4)
  // La ruta puede reutilizar esta instancia para otro id. La key reinicia
  // galería y opciones al cambiar de lote sin sincronizar props con efectos.
  return (
    <section className="wrap page">
      <div className="crumbs">
        <Link to="/shop">All coffees</Link>
        <ChevronRight size={14} />
        {product.name}
      </div>
      <div className="details" key={id}>
        <Gallery product={product} />
        <div>
          <div className="eyebrow">
            <MapPin size={16} />
            {product.region}, Ecuador
          </div>
          <h1>{product.name}</h1>
          <p className="notes">{product.notes.join(' · ')}</p>
          <dl className="facts">
            {[
              ['Farm', product.farm],
              ['Altitude', `${product.altitude.toLocaleString('en-US')} m`],
              ['Variety', product.variety],
              ['Process', product.process],
              ['Roast', product.roast],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Options product={product} />
        </div>
      </div>
      {related && related.length > 0 && (
        <div className="section">
          <h2 className="mb-8">You may also like</h2>
          <Coffees products={related} />
        </div>
      )}
    </section>
  )
}
