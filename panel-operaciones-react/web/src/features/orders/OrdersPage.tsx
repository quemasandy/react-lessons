// Utilidad para mostrar la hora de la última actualización.
import { formatTime } from '../../shared/format'
// Hook que retrasa el texto de búsqueda.
import { useDebouncedValue } from '../../shared/useDebouncedValue'
// Panel de detalle del pedido elegido.
import { OrderDetail } from './OrderDetail'
// Formulario de filtros.
import { OrdersFilters } from './OrdersFilters'
// Tabla que solo pinta.
import { OrdersTable } from './OrdersTable'
// Controles de paginación.
import { Pagination } from './Pagination'
// Hook que lee los pedidos con TanStack Query.
import { useOrders } from './useOrders'
// Filtros guardados en la URL.
import { useOrdersSearchParams } from './useOrdersSearchParams'
// Hook que escucha los pedidos en tiempo real.
import { useOrdersRealtime } from './useOrdersRealtime'
// Tipos del estado, el orden y la consulta.
import type { OrderSortField, OrderStatus, OrdersQuery, SortDirection } from './types'

// Filas por página.
const PAGE_SIZE = 10

// Dirección con la que empieza cada columna al pulsarla por primera vez.
const DEFAULT_DIRECTION: Record<OrderSortField, SortDirection> = {
  // Lo más reciente primero.
  createdAt: 'desc',
  // Lo más caro primero.
  total: 'desc',
  // Alfabético de la A a la Z.
  customer: 'asc',
// Cierre del objeto.
}

// Componente contenedor: lee los filtros de la URL y decide qué mostrar según el estado de la consulta.
export function OrdersPage() {
  // Filtros, orden, página y pedido abierto, todos guardados en la URL.
  const { view, update } = useOrdersSearchParams()
  // El buscador espera 300 ms sin teclear antes de pedir datos.
  const debouncedSearch = useDebouncedValue(view.q.trim())

  // Consulta derivada de la URL: se calcula en cada render, no se guarda aparte.
  const query: OrdersQuery = {
    // Solo envía el estado si hay uno elegido.
    status: view.status || undefined,
    // Solo envía la búsqueda si tiene texto.
    q: debouncedSearch || undefined,
    // Columna de orden.
    sortBy: view.sortBy,
    // Dirección del orden.
    sortDir: view.sortDir,
    // Página actual.
    page: view.page,
    // Tamaño de página.
    pageSize: PAGE_SIZE,
  // Cierre de la consulta.
  }

  // Conexión en vivo: mantiene la caché al día y dice qué filas resaltar.
  const { connected, recentIds } = useOrdersRealtime()

  // Todo el estado de la petición viene del hook.
  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch, dataUpdatedAt } = useOrders(query)

  // Cambiar un filtro vuelve a la página 1, en el mismo evento; no hace falta un useEffect.
  function handleStatusChange(next: OrderStatus | '') {
    // Nuevo estado y primera página; esto sí queda en el historial.
    update({ status: next, page: 1 })
  // Cierre de handleStatusChange.
  }

  // Igual para la búsqueda, pero sin una entrada de historial por cada tecla.
  function handleSearchChange(next: string) {
    // Nuevo texto y primera página.
    update({ q: next, page: 1 }, { replace: true })
  // Cierre de handleSearchChange.
  }

  // Pulsar una columna: si ya era la activa invierte la dirección; si no, empieza con su dirección por defecto.
  function handleSort(field: OrderSortField) {
    // ¿Misma columna?
    const sortDir = view.sortBy === field ? (view.sortDir === 'asc' ? 'desc' : 'asc') : DEFAULT_DIRECTION[field]
    // Nuevo orden y primera página.
    update({ sortBy: field, sortDir, page: 1 })
  // Cierre de handleSort.
  }

  // Los filtros se muestran siempre, también mientras carga o si hay error.
  return (
    // Rejilla de dos columnas: lista a la izquierda y detalle a la derecha cuando hay uno abierto.
    <div className={view.selected ? 'layout layout--with-detail' : 'layout'}>
      {/* Columna de la lista. */}
      <section aria-label="Lista de pedidos">
        {/* Formulario de filtros controlado por este componente. */}
        <OrdersFilters status={view.status} search={view.q} onStatusChange={handleStatusChange} onSearchChange={handleSearchChange} />
        {/* Primera carga: todavía no hay datos de ninguna lista. */}
        {isPending && <p role="status" className="loading">Cargando pedidos…</p>}
        {/* Error tras el reintento automático. */}
        {isError && (
          // Anuncia el error de inmediato.
          <div role="alert" className="error">
            {/* `error` es el Error que lanzó fetchOrders. */}
            <p>No pudimos cargar los pedidos: {error.message}</p>
            {/* `refetch` vuelve a ejecutar la consulta. */}
            <button type="button" onClick={() => refetch()}>Reintentar</button>
          {/* Cierre del bloque de error. */}
          </div>
        // Cierre del bloque condicional.
        )}
        {/* Con datos: barra, tabla y paginación. */}
        {data && (
          // Contenedor que se atenúa mientras llegan los datos de otra página o filtro.
          <div className={isPlaceholderData ? 'results is-stale' : 'results'}>
            {/* Barra con la hora de los datos y el botón de actualizar. */}
            <div className="toolbar">
              {/* Indicador de la conexión en tiempo real. */}
              <span className={connected ? 'live live--on' : 'live'}>{connected ? '● En vivo' : '○ Sin conexión en vivo'}</span>
              {/* Hora en que llegaron los datos que se ven. */}
              <span className="toolbar__info">Actualizado a las {formatTime(new Date(dataUpdatedAt).toISOString())}</span>
              {/* `isFetching` es verdadero también en refrescos en segundo plano, cuando ya hay datos. */}
              {isFetching && <span role="status" className="toolbar__info">Actualizando…</span>}
              {/* Pide los datos de nuevo sin borrar la tabla mientras tanto. */}
              <button type="button" onClick={() => refetch()} disabled={isFetching}>Actualizar</button>
            {/* Cierre de la barra. */}
            </div>
            {/* La tabla recibe la página actual y el orden. */}
            <OrdersTable
              // Pedidos de la página actual.
              orders={data.items}
              // Columna de orden.
              sortBy={view.sortBy}
              // Dirección del orden.
              sortDir={view.sortDir}
              // Cambia el orden.
              onSort={handleSort}
              // Fila resaltada.
              selectedId={view.selected}
              // Abre el detalle.
              onSelect={(id) => update({ selected: id })}
              // Filas que acaban de llegar o cambiar.
              highlightIds={recentIds}
            // Cierre de las props de la tabla.
            />
            {/* Paginación con los datos que devolvió la API. */}
            <Pagination page={data.page} pageCount={data.pageCount} total={data.total} onPageChange={(page) => update({ page })} />
          {/* Cierre del contenedor de resultados. */}
          </div>
        // Cierre del bloque condicional.
        )}
      {/* Cierre de la columna de la lista. */}
      </section>
      {/* Detalle del pedido elegido; `key` hace que el panel empiece de cero al cambiar de pedido. */}
      {view.selected && <OrderDetail key={view.selected} orderId={view.selected} onClose={() => update({ selected: null })} />}
    {/* Cierre de la rejilla. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de OrdersPage.
}
