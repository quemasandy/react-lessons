// PASO 6 · Sesión simulada: no hay backend ni contraseñas, solo un nombre guardado en sessionStorage.
// En una app real esto sería una cookie o un token que valida el servidor.

// Forma del usuario que ha iniciado sesión.
export type Usuario = {
  // Nombre con el que entró.
  nombre: string
}

// Clave con la que guardamos la sesión en sessionStorage.
const CLAVE = 'sesion-ejercicio-routing'

// Devuelve el usuario actual o null si nadie ha entrado.
export function obtenerUsuario(): Usuario | null {
  // Lee el texto guardado.
  const guardado = sessionStorage.getItem(CLAVE)
  // Si existe, lo convierte de JSON a objeto; si no, null.
  return guardado ? (JSON.parse(guardado) as Usuario) : null
}

// "Inicia sesión" guardando el nombre.
export function iniciarSesion(nombre: string): Usuario {
  // Objeto del usuario.
  const usuario = { nombre }
  // Lo guarda como JSON (dura hasta cerrar la pestaña).
  sessionStorage.setItem(CLAVE, JSON.stringify(usuario))
  // Lo devuelve.
  return usuario
}

// "Cierra sesión" borrando lo guardado.
export function cerrarSesion(): void {
  // Elimina la clave.
  sessionStorage.removeItem(CLAVE)
}
