// Outlet marca dónde se pinta la ruta hija de "/libros".
import { Outlet } from 'react-router'

// PASO 2 · Layout anidado: vive dentro del <Outlet /> de LayoutPrincipal y tiene su propio <Outlet />.
export default function LayoutLibros() {
  // Cabecera de la sección de libros y hueco para la ruta hija.
  return (
    // Sección de la página dedicada a libros.
    <section>
      {/* Título que se mantiene mientras navegas entre las rutas hijas de /libros. */}
      <h1>Libros</h1>
      {/* Aclaración para el ejercicio. */}
      <p>
        {/* Texto explicativo. */}
        <small>Esta cabecera es de LayoutLibros. Lo de abajo es la ruta hija.</small>
      </p>
      {/* Segundo nivel de anidamiento: aquí se pinta el índice o el detalle de un libro. */}
      <Outlet />
    </section>
  )
}
