// isRouteErrorResponse reconoce el 404 que lanza el loader; useRouteError lo lee.
import { isRouteErrorResponse, useRouteError } from 'react-router'

// PASO 5 · ErrorBoundary de "/libros/:libroId": como está en la ruta hija, la lista del layout sigue visible.
export default function ErrorLibro() {
  // Lo que lanzó cargarLibro.
  const error = useRouteError()
  // Un 404 se explica con su propio mensaje.
  if (isRouteErrorResponse(error) && error.status === 404) {
    // Aviso dentro del hueco del detalle.
    return <p className="error">404 · {String(error.data)}</p>
  }
  // Cualquier otro error, aviso genérico.
  return <p className="error">No se pudo cargar el libro.</p>
}
