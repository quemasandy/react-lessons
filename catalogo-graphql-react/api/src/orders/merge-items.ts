// Junta las líneas repetidas de un carrito: [{A,1},{A,2}] → [{A,3}].

// Forma mínima de una línea.
export type ItemLine = { productId: string; quantity: number };

// Suma las cantidades por producto y ordena por id.
export function mergeItems(items: readonly ItemLine[]): ItemLine[] {
  // Mapa productId → cantidad acumulada.
  const totals = new Map<string, number>();
  // Recorremos cada línea.
  for (const item of items) {
    // Sumamos a lo que ya hubiera.
    totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  } // Cierra el bloque.
  // Ordenar por id hace que dos pedidos simultáneos bloqueen las filas en el mismo orden y no se bloqueen entre sí (deadlock).
  return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([productId, quantity]) => ({ productId, quantity }));
} // Cierra el bloque.
