// Hook de React Router que lee y escribe la parte `?a=1&b=2` de la dirección.
import { useSearchParams } from 'react-router'
// Lista de estados y tipos del orden y del estado.
import { ORDER_STATUSES, type OrderSortField, type OrderStatus, type SortDirection } from './types'

// Columnas válidas para ordenar.
const SORT_FIELDS: readonly OrderSortField[] = ['createdAt', 'total', 'customer']

// Estado de la pantalla tal como vive en la URL.
export type OrdersView = {
  // Estado elegido o vacío para todos.
  status: OrderStatus | ''
  // Texto del buscador, sin esperar.
  q: string
  // Columna de orden.
  sortBy: OrderSortField
  // Dirección del orden.
  sortDir: SortDirection
  // Página actual.
  page: number
  // Pedido abierto en el detalle, o null.
  selected: string | null
// Cierre de OrdersView.
}

// Valores cuando la URL no dice nada; no se escriben en la URL para que quede corta.
const DEFAULTS: OrdersView = { status: '', q: '', sortBy: 'createdAt', sortDir: 'desc', page: 1, selected: null }

// Lee la URL y descarta lo que no sea válido: cualquiera puede escribir cualquier cosa en la barra de direcciones.
function parse(params: URLSearchParams): OrdersView {
  // Texto crudo de cada parámetro.
  const status = params.get('status')
  // Columna pedida.
  const sortBy = params.get('sortBy')
  // Dirección pedida.
  const sortDir = params.get('sortDir')
  // Página pedida como número.
  const page = Number(params.get('page'))
  // Estado de la pantalla con valores seguros.
  return {
    // Solo un estado de la lista.
    status: ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : DEFAULTS.status,
    // Cualquier texto vale para buscar.
    q: params.get('q') ?? DEFAULTS.q,
    // Solo una columna válida.
    sortBy: SORT_FIELDS.includes(sortBy as OrderSortField) ? (sortBy as OrderSortField) : DEFAULTS.sortBy,
    // Solo asc o desc.
    sortDir: sortDir === 'asc' || sortDir === 'desc' ? sortDir : DEFAULTS.sortDir,
    // Un entero positivo o la primera página.
    page: Number.isInteger(page) && page >= 1 ? page : DEFAULTS.page,
    // El id tal cual; si no existe, el detalle mostrará el error de la API.
    selected: params.get('selected'),
  // Cierre del objeto.
  }
// Cierre de parse.
}

// Estado de la tabla guardado en la URL: se puede recargar, compartir o volver atrás y la vista se conserva.
export function useOrdersSearchParams() {
  // Parámetros actuales y función para cambiarlos.
  const [params, setParams] = useSearchParams()
  // Vista derivada de la URL en cada render; no hay copia en useState que pueda desincronizarse.
  const view = parse(params)

  // Cambia una parte de la vista; `replace` evita llenar el historial con cada tecla del buscador.
  function update(changes: Partial<OrdersView>, options: { replace?: boolean } = {}) {
    // Vista nueva con los cambios aplicados.
    const next = { ...view, ...changes }
    // Parámetros nuevos desde cero.
    const nextParams = new URLSearchParams()
    // Recorre cada campo de la vista.
    for (const key of Object.keys(next) as (keyof OrdersView)[]) {
      // Valor del campo.
      const value = next[key]
      // Solo se escriben los que difieren del valor por defecto y no están vacíos.
      if (value !== DEFAULTS[key] && value !== null && value !== '') nextParams.set(key, String(value))
    // Cierre del for.
    }
    // Navega a la misma página con la nueva cadena de consulta.
    setParams(nextParams, options)
  // Cierre de update.
  }

  // La vista y la función para cambiarla.
  return { view, update }
// Cierre de useOrdersSearchParams.
}
