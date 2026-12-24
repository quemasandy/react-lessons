// redirect crea una respuesta que manda al usuario a otra URL; ActionFunctionArgs tipa los argumentos.
import { redirect, type ActionFunctionArgs } from 'react-router'
// Función que guarda un libro.
import { crearLibro } from './datos/libros'
// Funciones de la sesión simulada.
import { cerrarSesion, iniciarSesion } from './datos/sesion'
// Validación de la URL de vuelta tras el login.
import { destinoSeguro } from './destinoSeguro'

// Errores de validación por campo del formulario.
export type ErroresLibro = Partial<Record<'titulo' | 'autor' | 'anio', string>>

// PASO 4 · Una action recibe los envíos de <Form method="post"> de su ruta (como un endpoint POST).
export async function crearLibroAction({ request }: ActionFunctionArgs) {
  // Los campos del formulario llegan como FormData, igual que en un POST normal.
  const formulario = await request.formData()
  // Lee el título (o cadena vacía).
  const titulo = String(formulario.get('titulo') ?? '').trim()
  // Lee el autor.
  const autor = String(formulario.get('autor') ?? '').trim()
  // Lee el año y lo convierte a número.
  const anio = Number(formulario.get('anio'))

  // Objeto donde acumulamos los errores.
  const errores: ErroresLibro = {}
  // El título es obligatorio.
  if (!titulo) errores.titulo = 'Escribe un título.'
  // El autor es obligatorio.
  if (!autor) errores.autor = 'Escribe un autor.'
  // El año debe ser un entero razonable.
  if (!Number.isInteger(anio) || anio < 1 || anio > 2100) errores.anio = 'Escribe un año válido.'

  // Si hay errores, los devolvemos: el componente los lee con useActionData() y no navegamos.
  if (Object.keys(errores).length > 0) return { errores }

  // Todo correcto: guardamos el libro.
  const libro = await crearLibro({ titulo, autor, anio })
  // Y mandamos al usuario a su detalle. Después de una action, React Router vuelve a ejecutar los loaders.
  return redirect(`/libros/${libro.id}`)
}

// PASO 6 · Action de "/login": "inicia sesión" y vuelve a donde el usuario quería ir.
export async function loginAction({ request }: ActionFunctionArgs) {
  // Campos del formulario.
  const formulario = await request.formData()
  // Nombre escrito.
  const nombre = String(formulario.get('nombre') ?? '').trim()
  // Destino guardado en un campo oculto.
  const redirigirA = destinoSeguro(String(formulario.get('redirigirA') ?? ''))
  // El nombre es obligatorio.
  if (!nombre) return { error: 'Escribe tu nombre para entrar.' }
  // Guardamos la sesión simulada.
  iniciarSesion(nombre)
  // Y redirigimos al destino.
  return redirect(redirigirA)
}

// PASO 6 · Action de "/logout": no tiene componente, solo recibe el POST del botón «Salir».
export async function logoutAction() {
  // Borramos la sesión.
  cerrarSesion()
  // Volvemos al inicio; el loader de la raíz se vuelve a ejecutar y el menú cambia a «Entrar».
  return redirect('/')
}
