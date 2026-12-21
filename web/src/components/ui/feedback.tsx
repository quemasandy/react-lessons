import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from './button'
export function Issue({ error, retry }: { error: Error | null; retry?: () => void }) {
  if (!error) return null
  return (
    <div role="alert" className="issue">
      {error.message}{' '}
      {retry && (
        <Button size="small" variant="outline" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  )
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="empty">
      <h2>{title}</h2>
      {children ?? (
        <Link to="/shop" className="button solid">
          Explore coffees
        </Link>
      )}
    </section>
  )
}
export function Skeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="card-grid" aria-busy="true" aria-label="Loading coffees">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  )
}
