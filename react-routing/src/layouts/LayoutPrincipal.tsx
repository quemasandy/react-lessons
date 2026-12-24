// Outlet pinta la hija; useLocation da la URL; useNavigation dice si hay una navegación en curso.
import { Outlet, useLocation, useNavigation } from 'react-router'
// Menú con los enlaces.
import Menu from '../componentes/Menu'

// Layout: la parte de la página que comparten todas las rutas hijas.
export default function LayoutPrincipal() {
  // Objeto con pathname, search y hash de la URL actual.
  const location = useLocation()
  // PASO 4 · state es "idle", "loading" (corriendo loaders) o "submitting" (corriendo una action).
  const navigation = useNavigation()
  // Hay trabajo pendiente si no está en reposo.
  const ocupado = navigation.state !== 'idle'

  // Estructura común: menú arriba, página en medio, pie abajo.
  return (
    // Fragmento para agrupar sin un div extra.
    <>
      {/* El menú se pinta una vez aquí. */}
      <Menu />
      {/* Aviso visible mientras los loaders de la siguiente página terminan. */}
      {ocupado && <p role="status">Cargando…</p>}
      {/* Mientras carga, la página anterior sigue visible pero atenuada. */}
      <main className={ocupado ? 'cargando' : ''}>
        {/* Aquí React Router pinta la ruta hija que coincide con la URL. */}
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
