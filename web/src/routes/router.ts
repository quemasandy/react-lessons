import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { storeQueryClient } from '@/app/client'
import { catalogQuery, productQuery, productsQuery, sessionQuery } from '@/lib/api'
import { filtersSchema } from '@/features/catalog/filters'
import { Layout, Missing, RouteFailure } from '@/components/layout/Layout'
import { Home } from '@/features/home/Home'

const root = createRootRouteWithContext<{ client: QueryClient }>()({
  component: Layout,
  errorComponent: RouteFailure,
  notFoundComponent: Missing,
})
const parent = () => root
const home = createRoute({
  getParentRoute: parent,
  path: '/',
  component: Home,
  loader: ({ context }) => {
    void context.client.prefetchQuery(productsQuery)
  },
})
const shop = createRoute({
  getParentRoute: parent,
  path: '/shop',
  validateSearch: (input) => filtersSchema.parse(input),
  loaderDeps: ({ search }) => search,
  // Prefetch inicia red y descarga del módulo en paralelo. La propia página
  // dibuja el skeleton y conserva los controles si falla una petición.
  loader: ({ context, deps }) => {
    void context.client.prefetchQuery(catalogQuery(deps))
  },
  component: lazyRouteComponent(() => import('@/features/catalog/Catalog')),
})
const product = createRoute({
  getParentRoute: parent,
  path: '/coffee/$id',
  loader: async ({ context, params }) => {
    void context.client.prefetchQuery(productsQuery)
    await context.client.ensureQueryData(productQuery(params.id))
  },
  component: lazyRouteComponent(() => import('@/features/product/Details')),
})
const bag = createRoute({
  getParentRoute: parent,
  path: '/cart',
  component: lazyRouteComponent(() => import('@/features/cart/Cart')),
})
const wishlist = createRoute({
  getParentRoute: parent,
  path: '/wishlist',
  component: lazyRouteComponent(() => import('@/features/wishlist/Wishlist')),
})
const checkout = createRoute({
  getParentRoute: parent,
  path: '/checkout',
  component: lazyRouteComponent(() => import('@/features/checkout/CheckoutPage')),
})
const login = createRoute({
  getParentRoute: parent,
  path: '/login',
  component: lazyRouteComponent(() => import('@/features/auth/Login')),
})
const account = createRoute({
  getParentRoute: parent,
  path: '/account',
  beforeLoad: async ({ context }) => {
    const user = await context.client.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
    return { user }
  },
  component: lazyRouteComponent(() => import('@/features/auth/Account')),
})
// Esta comprobación mejora la navegación. No es una barrera de seguridad.
const admin = createRoute({
  getParentRoute: parent,
  path: '/admin',
  beforeLoad: async ({ context }) => {
    const user = await context.client.ensureQueryData(sessionQuery)
    if (!user) throw redirect({ to: '/login' })
    if (user.role !== 'admin') throw redirect({ to: '/account' })
    return { user }
  },
  component: lazyRouteComponent(() => import('@/features/admin/Dashboard')),
})
const learning = createRoute({
  getParentRoute: parent,
  path: '/learning',
  validateSearch: (search): { lesson?: string; origin?: string } => ({
    lesson: typeof search.lesson === 'string' ? search.lesson : undefined,
    origin: typeof search.origin === 'string' ? search.origin : undefined,
  }),
  component: lazyRouteComponent(() => import('@/features/learning/Learning')),
})
export const router = createRouter({
  routeTree: root.addChildren([
    home,
    shop,
    product,
    bag,
    wishlist,
    checkout,
    login,
    account,
    admin,
    learning,
  ]),
  context: { client: storeQueryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
})
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
