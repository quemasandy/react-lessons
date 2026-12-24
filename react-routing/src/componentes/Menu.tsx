// Form envía el logout como POST; NavLink es un Link que sabe si su ruta está activa.
import { Form, NavLink } from 'react-router'
// Tipo del usuario de la sesión.
import type { Usuario } from '../datos/sesion'

// Props del menú: el usuario actual o null.
type Props = {
  // Quién ha entrado (null si nadie).
  usuario: Usuario | null
}

// Menú de navegación. Lo pinta el layout una sola vez.
export default function Menu({ usuario }: Props) {
  // Devuelve la barra de enlaces.
  return (
    // Etiqueta semántica para la navegación principal.
    <nav>
      {/* `end` hace que "/" solo esté activo en "/" exacto. */}
      <NavLink to="/" end>
        {/* Texto del enlace. */}
        Inicio
      </NavLink>
      {/* Activo en "/libros" y en cualquier ruta hija. */}
      <NavLink to="/libros">Libros</NavLink>
      {/* Activo solo en "/acerca". */}
      <NavLink to="/acerca">Acerca de</NavLink>
      {/* PASO 6 · Ruta protegida: el enlace se ve siempre, pero sin sesión el middleware te manda a /login. */}
      <NavLink to="/admin">Admin</NavLink>
      {/* Con sesión, botón para salir; sin sesión, enlace para entrar. */}
      {usuario ? (
        // action="/logout" envía el POST a la action de esa ruta, aunque estemos en otra página.
        <Form method="post" action="/logout">
          {/* Botón de envío. */}
          <button type="submit">Salir ({usuario.nombre})</button>
        </Form>
      ) : (
        // Enlace a la página de login.
        <NavLink to="/login">Entrar</NavLink>
      )}
    </nav>
  )
}
