// Utilidad para mostrar la hora de la última actualización.
import { formatTime } from '../../shared/format'
// Tabla que solo pinta.
import { OrdersTable } from './OrdersTable'
// Hook que lee los pedidos con TanStack Query.
import { useOrders } from './useOrders'

// Componente contenedor: decide qué mostrar según el estado de la consulta.
export function OrdersPage() {
  // Todo el estado de la petición viene del hook; ya no hay useState ni useEffect aquí.
  const { data: orders, isPending, isError, error, isFetching, refetch, dataUpdatedAt } = useOrders()

  // `isPending`: todavía no hay datos en caché.
  if (isPending) {
    // Mensaje de carga que anuncian los lectores de pantalla.
    return <p role="status" className="loading">Cargando pedidos…</p>
  // Cierre del if.
  }

  // `isError`: la petición falló incluso después del reintento automático.
  if (isError) {
    // Bloque de error con opción de reintentar.
    return (
      // Anuncia el error de inmediato.
      <div role="alert" className="error">
        {/* `error` es el Error que lanzó fetchOrders. */}
        <p>No pudimos cargar los pedidos: {error.message}</p>
        {/* `refetch` vuelve a ejecutar la consulta. */}
        <button type="button" onClick={() => refetch()}>Reintentar</button>
      {/* Cierre del bloque de error. */}
      </div>
    // Cierre del JSX.
    )
  // Cierre del if.
  }

  // Aquí ya hay datos; pueden estar refrescándose en segundo plano.
  return (
    // Fragmento: agrupa elementos sin añadir un div extra al HTML.
    <>
      {/* Barra con la hora de los datos y el botón de actualizar. */}
      <div className="toolbar">
        {/* Hora en que llegaron los datos que se ven. */}
        <span className="toolbar__info">Actualizado a las {formatTime(new Date(dataUpdatedAt).toISOString())}</span>
        {/* `isFetching` es verdadero también en refrescos en segundo plano, cuando ya hay datos. */}
        {isFetching && <span role="status" className="toolbar__info">Actualizando…</span>}
        {/* Pide los datos de nuevo sin borrar la tabla mientras tanto. */}
        <button type="button" onClick={() => refetch()} disabled={isFetching}>Actualizar</button>
      {/* Cierre de la barra. */}
      </div>
      {/* La tabla recibe los pedidos de la caché. */}
      <OrdersTable orders={orders} />
    {/* Cierre del fragmento. */}
    </>
  // Cierre del JSX.
  )
// Cierre de OrdersPage.
}
