// Props de la paginación.
type PaginationProps = {
  // Página actual, desde 1.
  page: number
  // Total de páginas.
  pageCount: number
  // Total de pedidos que cumplen el filtro.
  total: number
  // Avisa al padre de la nueva página.
  onPageChange: (page: number) => void
// Cierre del tipo de props.
}

// Controles de «anterior» y «siguiente» con el resumen de la página.
export function Pagination({ page, pageCount, total, onPageChange }: PaginationProps) {
  // Marcado de la paginación.
  return (
    // `<nav>` con nombre accesible para distinguirlo de otras navegaciones.
    <nav className="pagination" aria-label="Paginación de pedidos">
      {/* Va a la página anterior; desactivado en la primera. */}
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>Anterior</button>
      {/* Resumen de dónde estamos. */}
      <span>Página {page} de {pageCount} · {total} pedidos</span>
      {/* Va a la página siguiente; desactivado en la última. */}
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}>Siguiente</button>
    {/* Cierre de la navegación. */}
    </nav>
  // Cierre del JSX.
  )
// Cierre de Pagination.
}
