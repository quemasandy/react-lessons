import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { api, ApiError, productsQuery, sessionQuery } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Issue, Skeletons, Empty } from '@/components/ui/feedback'
import { useCart } from '../cart/store'
import { quote } from '../cart/pricing'
import { Summary } from '../cart/Summary'
import { usd, type Product } from '../product/model'
import type { Order } from '../orders/model'
import type { User } from '../auth/model'
import { addressSchema, contactSchema, type Checkout } from './schema'

type Draft = Pick<Checkout, 'contact' | 'address' | 'shipping' | 'payment'>
const steps = ['Contact', 'Address', 'Shipping', 'Review & pay']
const fields = {
  'contact.name': 'Full name',
  'contact.email': 'Email address',
  'address.street': 'Street address',
  'address.city': 'City',
  'address.province': 'State or province',
  'address.country': 'Country',
  'address.postal': 'Postal code',
}
function Confirmation({ order }: { order: Order }) {
  return (
    <div className="wrap empty">
      <CheckCircle2 size={50} />
      <div className="eyebrow">{order.id}</div>
      <h1>Order confirmed</h1>
      <p>
        Thank you, {order.contact.name}. Your simulated {usd(order.total)} order is{' '}
        {order.status.toLowerCase()}.
      </p>
      <p>No payment was taken. Nothing will be shipped.</p>
      {order.owner && (
        <Link className="text-link" to="/account">
          View order history
        </Link>
      )}
      <Link className="button solid" to="/shop">
        Continue shopping
      </Link>
    </div>
  )
}
function CheckoutForm({ products, user }: { products: Product[]; user: User | null }) {
  const { lines, coupon, clear } = useCart()
  const client = useQueryClient()
  const [step, setStep] = useState(0)
  const order = useMutation({
    mutationFn: (body: Checkout) => api<Order>('orders', 'POST', body),
    onSettled: (_data, error) => {
      if (error instanceof ApiError && error.status === 402) return
      for (const name of ['products', 'catalog', 'orders'])
        void client.invalidateQueries({ queryKey: [name] })
    },
  })
  const initial: Draft = {
    contact: { name: user?.name ?? '', email: user?.email ?? '' },
    address: { street: '', country: '', city: '', province: '', postal: '' },
    shipping: 'Standard',
    payment: 'approved',
  }
  // Un único formulario conserva los campos al desmontar cada paso. El estado
  // local solo decide qué fragmento mostrar. Zod valida el paso activo.
  const form = useForm({
    defaultValues: initial,
    validators: {
      onSubmit: ({ value }) => {
        const result =
          step === 0
            ? contactSchema.safeParse(value.contact)
            : step === 1
              ? addressSchema.safeParse(value.address)
              : null
        if (result && !result.success)
          return {
            fields: Object.fromEntries(
              result.error.issues.map((issue) => [
                `${step === 0 ? 'contact' : 'address'}.${String(issue.path[0])}`,
                issue.message,
              ]),
            ),
          }
      },
    },
    onSubmit: async ({ value }) => {
      if (step < 3) {
        setStep(step + 1)
        return
      }
      const basket = quote(products, lines, coupon, value.shipping)
      if (!basket.valid) return
      try {
        await order.mutateAsync({ ...value, lines, coupon, expectedTotal: basket.total })
        clear()
      } catch {
        /* useMutation expone el error sin perder los datos para el reintento. */
      }
    },
  })
  if (order.data) return <Confirmation order={order.data} />
  if (!lines.length) return <Empty title="Your bag is empty" />
  function input(name: keyof typeof fields) {
    return (
      <form.Field name={name} key={name}>
        {(field) => (
          <label>
            {fields[name]}
            <Input
              type={name === 'contact.email' ? 'email' : 'text'}
              name={name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              aria-invalid={!!field.state.meta.errors.length}
            />
            {field.state.meta.errors.length > 0 && (
              <span className="issue" role="alert">
                {String(field.state.meta.errors[0])}
              </span>
            )}
          </label>
        )}
      </form.Field>
    )
  }
  return (
    <section className="wrap page">
      <h1>Checkout</h1>
      <ol className="steps">
        {steps.map((name, index) => (
          <li key={name} aria-current={step === index ? 'step' : undefined}>
            {index + 1}. {name}
          </li>
        ))}
      </ol>
      <div className="two-col">
        <form
          className="stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void form.handleSubmit()
          }}
        >
          <h2 aria-live="polite">{steps[step]}</h2>
          {step === 0 && (
            <>
              <p>Demo checkout. Use fictional details only. This order stays in your browser.</p>
              {input('contact.name')}
              {input('contact.email')}
            </>
          )}
          {step === 1 && (
            <>
              {input('address.country')}
              {input('address.street')}
              <div className="field-grid">
                {input('address.city')}
                {input('address.province')}
                {input('address.postal')}
              </div>
              <small>
                State or province required for the US and Canada. Postal code optional for Hong Kong
                and the UAE.
              </small>
            </>
          )}
          {step === 2 && (
            <form.Field name="shipping">
              {(field) => (
                <fieldset className="stack">
                  <legend className="sr-only">Shipping method</legend>
                  {(['Standard', 'Express'] as const).map((method) => (
                    <label className="choice" key={method}>
                      <input
                        type="radio"
                        name="shipping"
                        checked={field.state.value === method}
                        onChange={() => field.handleChange(method)}
                      />
                      {method} · {method === 'Express' ? '3–5 days' : '7–12 days'} ·{' '}
                      {usd(quote(products, lines, coupon, method).delivery)}
                    </label>
                  ))}
                </fieldset>
              )}
            </form.Field>
          )}
          {step === 3 && (
            <>
              <form.Subscribe selector={(state) => state.values}>
                {({ contact, address, shipping }) => (
                  <div className="panel">
                    <b>
                      {contact.name} · {contact.email}
                    </b>
                    <p>
                      {[
                        address.street,
                        address.city,
                        address.province,
                        address.postal,
                        address.country,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    {shipping} shipping
                  </div>
                )}
              </form.Subscribe>
              <p>Simulated payment. No card or real payment details needed.</p>
              <form.Field name="payment">
                {(field) => (
                  <label>
                    Payment outcome
                    <select
                      disabled={order.isPending}
                      value={field.state.value}
                      onChange={(e) => {
                        field.handleChange(e.target.value as Draft['payment'])
                        order.reset()
                      }}
                    >
                      <option value="approved">Approve payment</option>
                      <option value="declined">Decline payment</option>
                    </select>
                  </label>
                )}
              </form.Field>
              <Issue error={order.error} />
            </>
          )}
          <div className="row gap-3">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                disabled={order.isPending}
                onClick={() => {
                  order.reset()
                  setStep(step - 1)
                }}
              >
                Back
              </Button>
            ) : (
              <Link to="/cart">Back to bag</Link>
            )}
            <Button
              type="submit"
              disabled={order.isPending || !quote(products, lines, coupon).valid}
            >
              {order.isPending ? 'Processing…' : step < 3 ? 'Continue' : 'Place demo order'}
              <ArrowRight />
            </Button>
          </div>
        </form>
        <form.Subscribe selector={(state) => state.values.shipping}>
          {(shipping) => (
            <Summary order={quote(products, lines, coupon, shipping)} items>
              <Link to="/cart" className="underline">
                Edit bag
              </Link>
            </Summary>
          )}
        </form.Subscribe>
      </div>
    </section>
  )
}
export default function CheckoutPage() {
  const products = useQuery(productsQuery)
  const user = useQuery(sessionQuery)
  if (products.isError || user.isError)
    return (
      <div className="wrap page">
        <Issue
          error={products.error || user.error}
          retry={() => {
            void products.refetch()
            void user.refetch()
          }}
        />
      </div>
    )
  if (products.isPending || user.isPending)
    return (
      <div className="wrap page">
        <Skeletons />
      </div>
    )
  return <CheckoutForm products={products.data} user={user.data} />
}
