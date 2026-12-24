// createContext crea una "caja" tipada para pasar datos del middleware a los loaders; redirect redirige.
import { createContext, redirect, type MiddlewareFunction } from 'react-router'
// Lectura de la sesión simulada.
import { obtenerUsuario, type Usuario } from './datos/sesion'

// Contexto donde el middleware deja al usuario para que los loaders protegidos lo lean.
export const usuarioContext = createContext<Usuario>()

// PASO 6 · Middleware: corre ANTES que los loaders y actions de su ruta y de todas sus hijas.
// Es el sitio ideal para proteger un grupo entero de rutas con una sola comprobación.
export const exigirSesion: MiddlewareFunction = ({ url, context }) => {
  // Miramos si hay alguien con la sesión iniciada.
  const usuario = obtenerUsuario()
  // Si no hay nadie, cortamos aquí: ningún loader protegido llega a ejecutarse.
  if (!usuario) {
    // Recordamos a dónde quería ir, para volver allí después de entrar.
    const destino = encodeURIComponent(url.pathname + url.search)
    // Lanzar un redirect detiene la navegación y manda a "/login?redirigirA=/admin".
    throw redirect(`/login?redirigirA=${destino}`)
  }
  // Si hay usuario, lo guardamos en el contexto para los loaders de las rutas hijas.
  context.set(usuarioContext, usuario)
}
