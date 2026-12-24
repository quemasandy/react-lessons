// Outlet marca dónde se pinta la ruta hija; useLocation da la URL actual.
import { Outlet, useLocation } from 'react-router'
// Menú con los enlaces.
import Menu from '../componentes/Menu'

// PASO 2 · Layout: la parte de la página que comparten todas las rutas hijas.
export default function LayoutPrincipal() {
  // Objeto con pathname, search y hash de la URL actual.
  const location = useLocation()

  // Estructura común: menú arriba, página en medio, pie abajo.
  return (
    // Fragmento para agrupar sin un div extra.
    <>
      {/* El menú se pinta una vez aquí y deja de repetirse en cada página. */}
      <Menu />
      {/* Contenedor principal de la página. */}
      <main>
        {/* Aquí React Router pinta la ruta hija que coincide con la URL (Inicio, Libros, Acerca de...). */}
        <Outlet />
      </main>
      {/* Pie que muestra la URL, para que veas qué está leyendo el router en cada momento. */}
      <footer>
        {/* Ruta y parámetros de búsqueda actuales. */}
        <small>URL actual: {location.pathname + location.search}</small>
      </footer>
    </>
  )
}
