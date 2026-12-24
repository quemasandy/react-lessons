// isRouteErrorResponse distingue un error con estado HTTP (404...) de un Error normal; Link enlaza.
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

// PASO 5 · ErrorBoundary general: se pinta en lugar de la ruta cuando un loader, action o componente falla.
export default function PaginaError() {
  // useRouteError devuelve lo que se lanzó (throw) en el loader, la action o el render.
  const error = useRouteError()

  // Caso 1: se lanzó una respuesta con estado, como throw data('...', { status: 404 }).
  if (isRouteErrorResponse(error)) {
    // Mostramos el código y el mensaje que mandó el loader.
    return (
      // Bloque de error.
      <section>
        {/* Código HTTP y su texto estándar. */}
        <h1>
          {/* Por ejemplo "404". */}
          {error.status} {error.statusText}
        </h1>
        {/* Lo que pasamos como primer argumento de data(). */}
        <p>{String(error.data)}</p>
        {/* Salida para el usuario. */}
        <Link to="/">Volver al inicio</Link>
      </section>
    )
  }

  // Caso 2: un Error de JavaScript (un bug o un fallo de red); cualquier otra cosa, texto genérico.
  const mensaje = error instanceof Error ? error.message : 'Error desconocido'
  // Mostramos un aviso general.
  return (
    // Bloque de error.
    <section>
      {/* Título del error inesperado. */}
      <h1>Algo salió mal</h1>
      {/* Mensaje del error. */}
      <p>{mensaje}</p>
      {/* Salida para el usuario. */}
      <Link to="/">Volver al inicio</Link>
    </section>
  )
}
