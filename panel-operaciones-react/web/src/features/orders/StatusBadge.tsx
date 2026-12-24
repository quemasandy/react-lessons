// Importa el tipo de estado para tipar la prop.
import type { OrderStatus } from './types'

// Props del componente: lo que el padre le pasa, como los parámetros de una función.
type StatusBadgeProps = {
  // Estado del pedido que se va a mostrar.
  status: OrderStatus
// Cierre del tipo de props.
}

// Etiqueta de color para un estado; recibe sus props desestructuradas.
export function StatusBadge({ status }: StatusBadgeProps) {
  // La clase CSS depende del estado, así cada uno tiene su color en index.css.
  return <span className={`badge badge--${status}`}>{status}</span>
// Cierre de StatusBadge.
}
