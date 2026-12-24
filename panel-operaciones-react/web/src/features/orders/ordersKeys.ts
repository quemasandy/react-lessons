// Claves de caché de los pedidos, reunidas en un solo lugar para no escribirlas a mano en cada componente.
// TanStack Query identifica cada dato por su clave: misma clave, mismo dato en caché.
export const ordersKeys = {
  // Raíz de todo lo relacionado con pedidos; invalidarla refresca listas y detalles a la vez.
  all: ['orders'] as const,
  // Clave de la lista de pedidos.
  list: () => [...ordersKeys.all, 'list'] as const,
// Cierre del objeto de claves.
}
