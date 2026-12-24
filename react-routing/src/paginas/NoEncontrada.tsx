// Link enlaza; useLocation da la URL que no coincidió con ninguna ruta.
import { Link, useLocation } from 'react-router'

// PASO 5 · Página 404 para URLs que no existen. La pinta la ruta comodín "*".
export default function NoEncontrada() {
  // URL actual, para decirle al usuario qué buscó.
  const { pathname } = useLocation()
  // Mensaje de página no encontrada.
  return (
    // Bloque del 404.
    <section>
      {/* Título. */}
      <h1>404 · Página no encontrada</h1>
      {/* Qué URL no existe. */}
      <p>No hay nada en «{pathname}».</p>
      {/* Salida. */}
      <Link to="/">Volver al inicio</Link>
    </section>
  )
}
