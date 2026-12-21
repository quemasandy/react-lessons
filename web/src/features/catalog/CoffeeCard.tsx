import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { photo, usd, type Product } from '../product/model'
import { Favorite } from '../wishlist/Favorite'

export function CoffeeCard({ product }: { product: Product }) {
  return (
    <article className="coffee-card">
      <Link to="/coffee/$id" params={{ id: product.id }} className="coffee-link">
        <div className="product-image">
          <img
            loading="lazy"
            src={photo(product.bag)}
            width={621}
            height={621}
            alt={`${product.name} coffee bag`}
          />
          {!product.stock && <span className="sold">Sold out</span>}
        </div>
        <div className="card-copy">
          <div className="eyebrow">
            {product.region} · {product.roast} roast
          </div>
          <h3>
            {product.name} <ArrowUpRight size={21} />
          </h3>
          <p>{product.notes.join(' · ')}</p>
          <b>
            {usd(product.price)} <small>/ 250 g</small>
          </b>
        </div>
      </Link>
      <Favorite product={product} />
    </article>
  )
}
export function Coffees({ products, list = false }: { products: Product[]; list?: boolean }) {
  return (
    <div className={list ? 'card-list' : 'card-grid'}>
      {products.map((product) => (
        <CoffeeCard key={product.id} product={product} />
      ))}
    </div>
  )
}
