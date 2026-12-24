// Hooks de React: useState guarda datos entre renderizados y useEffect ejecuta código después de pintar.
import { useEffect, useState } from 'react'
// Única función que sabe de dónde salen los pedidos.
import { fetchOrders } from './ordersApi'
// Tabla que solo pinta.
import { OrdersTable } from './OrdersTable'
// Tipo del pedido.
import type { Order } from './types'

// Los tres momentos de una petición, en un solo tipo para que no se mezclen.
type OrdersState =
  // Esperando la respuesta.
  | { status: 'loading' }
  // La petición falló y guardamos el mensaje.
  | { status: 'error'; message: string }
  // Llegaron los pedidos.
  | { status: 'success'; orders: Order[] }

// Componente contenedor: pide los datos y decide qué mostrar en cada momento.
export function OrdersPage() {
  // Estado de la petición; empieza cargando.
  const [state, setState] = useState<OrdersState>({ status: 'loading' })
  // Contador que, al cambiar, vuelve a disparar la petición; lo usa el botón «Reintentar».
  const [attempt, setAttempt] = useState(0)

  // Efecto: sincroniza el componente con algo externo, aquí la «API».
  useEffect(() => {
    // Bandera para ignorar una respuesta que llegue después de desmontar o de reintentar.
    let ignore = false
    // Llama a la API; devuelve una promesa.
    fetchOrders()
      // Si responde, guarda los pedidos, salvo que la respuesta ya no interese.
      .then((orders) => {
        // Comprueba la bandera antes de actualizar el estado.
        if (!ignore) setState({ status: 'success', orders })
      // Cierre del then.
      })
      // Si falla, guarda el mensaje de error.
      .catch((error: unknown) => {
        // Un `throw` puede lanzar cualquier cosa, así que comprobamos que sea un Error.
        const message = error instanceof Error ? error.message : 'Error desconocido'
        // Comprueba la bandera antes de actualizar el estado.
        if (!ignore) setState({ status: 'error', message })
      // Cierre del catch.
      })
    // Función de limpieza: React la ejecuta antes del siguiente efecto o al desmontar.
    return () => {
      // Marca la respuesta pendiente como descartable.
      ignore = true
    // Cierre de la limpieza.
    }
  // Lista de dependencias: el efecto se repite solo cuando cambia `attempt`.
  }, [attempt])

  // Vuelve a pedir los datos desde el botón de error.
  function handleRetry() {
    // Muestra de nuevo el estado de carga.
    setState({ status: 'loading' })
    // Cambiar `attempt` hace que el efecto se ejecute otra vez.
    setAttempt((current) => current + 1)
  // Cierre de handleRetry.
  }

  // Estado de carga.
  if (state.status === 'loading') {
    // `role="status"` hace que un lector de pantalla anuncie el mensaje.
    return <p role="status" className="loading">Cargando pedidos…</p>
  // Cierre del if.
  }

  // Estado de error.
  if (state.status === 'error') {
    // Muestra el mensaje y una forma de recuperarse.
    return (
      // `role="alert"` anuncia el error de inmediato.
      <div role="alert" className="error">
        {/* Mensaje que vino del error. */}
        <p>No pudimos cargar los pedidos: {state.message}</p>
        {/* Botón que repite la petición. */}
        <button type="button" onClick={handleRetry}>Reintentar</button>
      {/* Cierre del bloque de error. */}
      </div>
    // Cierre del JSX.
    )
  // Cierre del if.
  }

  // Aquí TypeScript ya sabe que el estado es «success» y que `state.orders` existe.
  return <OrdersTable orders={state.orders} />
// Cierre de OrdersPage.
}
