import { useState } from 'react'
import {
  Link,
  Outlet,
  useNavigate,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Heart, Menu, Moon, Search, ShoppingBag, Sun, UserRound } from 'lucide-react'
import { useTheme } from '@/hooks/theme'
import { useFavorites } from '@/features/wishlist/store'
import { useCart } from '@/features/cart/store'
import { sessionQuery } from '@/lib/api'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Empty, Issue } from '@/components/ui/feedback'

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Latitude Zero Coffee home">
      <img src="/sunrise.svg" width="58" height="50" alt="" />
      <span>
        Latitude Zero<small>COFFEE</small>
      </span>
    </Link>
  )
}
function Navigation({ onClick }: { onClick?: () => void }) {
  return (
    <nav className="navigation" aria-label="Main" onClick={onClick}>
      <Link to="/shop">Shop Coffee</Link>
      <Link to="/" hash="origins">
        Origins
      </Link>
      <Link to="/" hash="story">
        Our Story
      </Link>
      <Link to="/learning">Learning Lab</Link>
    </nav>
  )
}
function Header() {
  const [popup, setPopup] = useState<'search' | 'menu' | null>(null)
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const count = useCart((state) => state.lines.reduce((n, line) => n + line.quantity, 0))
  const saved = useFavorites((state) => state.ids.length)
  const { data: user } = useQuery(sessionQuery)
  const close = () => setPopup(null)
  const themeButton = (
    <button className="icon theme" aria-label={dark ? 'Light mode' : 'Dark mode'} onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </button>
  )
  const accountLink = (
    <Link className="icon account" to={user ? '/account' : '/login'} aria-label="Account">
      <UserRound />
      {user && <i />}
    </Link>
  )
  return (
    <header className="header">
      <div className="wrap header-row">
        <button className="menu-toggle icon" aria-label="Menu" onClick={() => setPopup('menu')}>
          <Menu />
        </button>
        <Brand />
        <Navigation />
        <div className="utilities">
          <button
            className="icon search"
            aria-label="Search coffee"
            onClick={() => setPopup('search')}
          >
            <Search />
          </button>
          {accountLink}
          <Link to="/wishlist" aria-label={`Wishlist, ${saved} saved`} className="icon">
            <Heart />
            {saved > 0 && <i />}
          </Link>
          <Link to="/cart" aria-label={`Shopping bag, ${count} items`} className="icon bag">
            <ShoppingBag />
            <span>{count}</span>
          </Link>
          <div className="divider" />
          {themeButton}
        </div>
      </div>
      {popup === 'menu' && (
        <Dialog title="Menu" onClose={close}>
          <Navigation onClick={close} />
          <div className="row mt-6" onClick={close}>
            <Link className="inline-flex gap-2 items-center" to={user ? '/account' : '/login'}>
              <UserRound size={19} />
              My account
            </Link>
            {themeButton}
          </div>
        </Dialog>
      )}
      {popup === 'search' && (
        <Dialog title="Find your coffee" onClose={close}>
          <form
            className="flex gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              const q = String(new FormData(event.currentTarget).get('q')).trim()
              close()
              void navigate({ to: '/shop', search: { q: q || undefined } })
            }}
          >
            <Input
              aria-label="Search by name, origin or flavor"
              name="q"
              maxLength={100}
              placeholder="Name, origin or flavor"
            />
            <Button type="submit" aria-label="Search">
              <ArrowRight />
            </Button>
          </form>
        </Dialog>
      )}
    </header>
  )
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="row flex-wrap gap-6">
          <Brand />
          <div className="footer-links">
            <Link to="/shop">Shop Coffee</Link>
            <Link to="/" hash="origins">
              Origins
            </Link>
            <Link to="/" hash="story">
              Our Story
            </Link>
            <Link to="/learning">Learning Lab</Link>
            <Link to="/account">Account</Link>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
        <div className="footnote">
          <span>© Latitude Zero Coffee · Ecuador</span>
          <span>Demo store. Farms, imagery, prices, orders and delivery terms are fictional.</span>
        </div>
      </div>
    </footer>
  )
}
export function Layout() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
export function Missing() {
  return <Empty title="Page not found" />
}
export function RouteFailure({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <div className="wrap page">
      <h1>Something went wrong</h1>
      <Issue
        error={error instanceof Error ? error : new Error(String(error))}
        retry={() => {
          reset()
          void router.invalidate()
        }}
      />
      <Link className="text-link" to="/">
        Return home
      </Link>
    </div>
  )
}
