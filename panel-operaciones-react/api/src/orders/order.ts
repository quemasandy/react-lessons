// Estados posibles de un pedido; el cliente de React usa la misma lista.
export const ORDER_STATUSES = ['pendiente', 'preparando', 'enviado', 'entregado', 'cancelado'] as const;

// Estados finales: un pedido entregado o cancelado ya no cambia.
export const FINAL_STATUSES: readonly OrderStatus[] = ['entregado', 'cancelado'];

// Tipo derivado de la lista: 'pendiente' | 'preparando' | ...; así la lista y el tipo nunca se separan.
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Forma de un pedido tal como sale por la API en JSON.
export type Order = {
  // Identificador legible, por ejemplo «PED-1001».
  id: string;
  // Nombre del cliente.
  customer: string;
  // Estado actual.
  status: OrderStatus;
  // Importe total en dólares.
  total: number;
  // Fecha y hora de creación en ISO 8601; JSON no tiene tipo fecha, así que viaja como texto.
  createdAt: string;
// Cierre del tipo Order.
};

// Respuesta de una lista paginada: una página de elementos y los datos para navegar.
export type Page<T> = {
  // Elementos de la página actual.
  items: T[];
  // Total de elementos que cumplen el filtro, en todas las páginas.
  total: number;
  // Número de página actual, empezando en 1.
  page: number;
  // Elementos por página.
  pageSize: number;
  // Número total de páginas.
  pageCount: number;
// Cierre del tipo Page.
};
