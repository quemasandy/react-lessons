// Outlet pinta la hija; useLoaderData lee el loader; useLocation da la URL; useNavigation el estado.
import { Outlet, useLoaderData, useLocation, useNavigation } from 'react-router'
// Menú con los enlaces.
import Menu from '../componentes/Menu'
// Tipo del loader de la raíz.
import type { cargarSesion } from '../loaders'

// Layout: la parte de la página que comparten todas las rutas hijas.
export default function LayoutPrincipal() {
  // PASO 6 · El loader de la raíz dice quién ha entrado.
  const { usuario } = useLoaderData<typeof cargarSesion>()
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
      <Menu usuario={usuario} />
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
