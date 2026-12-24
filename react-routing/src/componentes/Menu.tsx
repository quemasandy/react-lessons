// NavLink es un Link que sabe si su ruta está activa y añade la clase `active`.
import { NavLink } from 'react-router'

// Menú de navegación. Desde el paso 2 lo pinta el layout una sola vez.
export default function Menu() {
  // Devuelve la barra de enlaces.
  return (
    // Etiqueta semántica para la navegación principal.
    <nav>
      {/* `end` hace que "/" solo esté activo en "/" exacto; sin él, estaría activo en todas las rutas. */}
      <NavLink to="/" end>
        {/* Texto del enlace. */}
        Inicio
      </NavLink>
      {/* Activo en "/libros" y en cualquier ruta hija, como "/libros/1". */}
      <NavLink to="/libros">Libros</NavLink>
      {/* Activo solo en "/acerca". */}
      <NavLink to="/acerca">Acerca de</NavLink>
    </nav>
  )
}
