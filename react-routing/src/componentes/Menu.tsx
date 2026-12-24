// Link es un enlace que cambia la URL sin recargar la página.
import { Link } from 'react-router'

// PASO 1 · Menú de navegación. Por ahora cada página lo incluye por su cuenta (el paso 2 lo mejora).
export default function Menu() {
  // Devuelve la barra de enlaces.
  return (
    // Etiqueta semántica para la navegación principal.
    <nav>
      {/* `to` es la ruta de destino; al pulsar, React Router cambia la URL y pinta otra página. */}
      <Link to="/">Inicio</Link>
      {/* Mismo mecanismo hacia otra ruta de la tabla. */}
      <Link to="/acerca">Acerca de</Link>
    </nav>
  )
}
