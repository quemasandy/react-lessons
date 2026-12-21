import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Trash2 } from 'lucide-react'
import { productsQuery } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Empty, Issue, Skeletons } from '@/components/ui/feedback'
import { photo, units, usd } from '../product/model'
import { lineKey, quote } from './pricing'
import { useCart } from './store'
import { Summary } from './Summary'
import { Quantity } from './Quantity'

function Promo() {
  const coupon = useCart((state) => state.coupon)
  const apply = useCart((state) => state.apply)
  const [invalid, setInvalid] = useState(false)
  return coupon ? (
    <button className="underline text-left" onClick={() => apply(false)}>
      Remove ZERO10
    </button>
  ) : (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          const code = String(new FormData(event.currentTarget).get('code')).trim().toUpperCase()
          setInvalid(code !== 'ZERO10')
          if (code === 'ZERO10') apply(true)
        }}
      >
        <Input name="code" placeholder="Promo code" aria-label="Promo code" />
        <Button type="submit" variant="outline" size="small">
          Apply
        </Button>
      </form>
      {invalid && (
        <p className="issue" role="alert">
          This code is invalid.
        </p>
      )}
      <small>Use ZERO10 for 10% off. Free standard shipping on $60 before discounts.</small>
    </div>
  )
}

export default function Cart() {
  const query = useQuery(productsQuery)
  const { lines, coupon, update } = useCart()
  if (!lines.length) return <Empty title="Your bag is empty" />
  if (query.isPending)
    return (
      <div className="wrap page">
        <Skeletons />
      </div>
    )
  if (query.isError)
    return (
      <div className="wrap page">
        <Issue error={query.error} retry={query.refetch} />
      </div>
    )
  const order = quote(query.data, lines, coupon)
  return (
    <section className="wrap page">
      <h1>Shopping bag</h1>
      <div className="two-col">
        <div>
          {order.entries.map(({ product, line, amount, available }) => {
            const key = lineKey(line)
            return (
              <article
                className="bag-line"
                key={key}
                aria-label={`${product?.name ?? 'Discontinued coffee'} · ${line.size} · ${line.grind}`}
              >
                {product && <img alt="" src={photo(product.bag)} />}
                <div className="grow">
                  {product ? (
                    <Link to="/coffee/$id" params={{ id: line.id }}>
                      <h3>{product.name}</h3>
                    </Link>
                  ) : (
                    <h3>Discontinued coffee</h3>
                  )}
                  <p>
                    {line.size} · {line.grind}
                  </p>
                  {available < 0 && (
                    <p className="issue">Unavailable. Reduce quantity or remove.</p>
                  )}
                  <Quantity
                    value={line.quantity}
                    max={line.quantity + Math.floor(available / units[line.size])}
                    onChange={(quantity) => update(key, quantity)}
                  />
                </div>
                <div className="line-price">
                  <b>{usd(amount)}</b>
                  <button
                    aria-label={`Remove ${product?.name ?? 'coffee'}`}
                    className="icon"
                    onClick={() => update(key, 0)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            )
          })}
          <Link className="text-link mt-6" to="/shop">
            Continue shopping <ArrowRight />
          </Link>
        </div>
        <Summary order={order}>
          <Promo />
          {order.valid && (
            <Link className="button solid" to="/checkout">
              Checkout <ArrowRight />
            </Link>
          )}
        </Summary>
      </div>
    </section>
  )
}
