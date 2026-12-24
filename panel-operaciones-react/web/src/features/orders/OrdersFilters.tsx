// Lista de estados para las opciones del selector y su tipo.
import { ORDER_STATUSES, type OrderStatus } from './types'

// Props del formulario de filtros: los valores actuales y las funciones para cambiarlos.
type OrdersFiltersProps = {
  // Estado elegido; cadena vacía significa «todos».
  status: OrderStatus | ''
  // Texto de búsqueda tal como lo escribe la persona.
  search: string
  // Avisa al padre de un nuevo estado.
  onStatusChange: (status: OrderStatus | '') => void
  // Avisa al padre de un nuevo texto.
  onSearchChange: (search: string) => void
// Cierre del tipo de props.
}

// Componente controlado: no guarda estado propio, muestra lo que le pasan y avisa de los cambios.
export function OrdersFilters({ status, search, onStatusChange, onSearchChange }: OrdersFiltersProps) {
  // Marcado del formulario.
  return (
    // `role="search"` marca la zona de búsqueda para tecnologías de asistencia.
    <div className="filters" role="search">
      {/* La etiqueta envuelve el campo, así al pulsarla se enfoca el campo. */}
      <label>
        {/* Texto de la etiqueta. */}
        Buscar
        {/* Campo controlado: su valor viene de React y cada tecla llama a onSearchChange. */}
        <input
          // Tipo búsqueda: muestra una «x» para borrar en algunos navegadores.
          type="search"
          // Valor actual.
          value={search}
          // Ejemplo de lo que se puede buscar.
          placeholder="ID o cliente"
          // `event.target.value` es el texto nuevo del campo.
          onChange={(event) => onSearchChange(event.target.value)}
        // Cierre del input.
        />
      {/* Cierre de la etiqueta. */}
      </label>
      {/* Etiqueta del selector de estado. */}
      <label>
        {/* Texto de la etiqueta. */}
        Estado
        {/* Selector controlado. */}
        <select
          // Valor actual.
          value={status}
          // El valor del select es texto; lo tratamos como estado o vacío.
          onChange={(event) => onStatusChange(event.target.value as OrderStatus | '')}
        // Cierre de la apertura del select.
        >
          {/* Opción para no filtrar. */}
          <option value="">Todos</option>
          {/* Una opción por estado. */}
          {ORDER_STATUSES.map((option) => (
            // `key` estable para cada opción.
            <option key={option} value={option}>{option}</option>
          // Cierre del map.
          ))}
        {/* Cierre del select. */}
        </select>
      {/* Cierre de la etiqueta. */}
      </label>
    {/* Cierre del contenedor. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de OrdersFilters.
}
