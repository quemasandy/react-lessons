// data crea una respuesta con estado; redirect redirige; LoaderFunctionArgs tipa los argumentos de cada loader.
import { data, redirect, type LoaderFunctionArgs } from 'react-router'
// Funciones de la "API" de libros.
import { listarLibros, obtenerLibro } from './datos/libros'
// Lectura de la sesión simulada.
import { obtenerUsuario } from './datos/sesion'
// Contexto donde el middleware deja al usuario.
import { usuarioContext } from './middleware'
// Validación de la URL de vuelta tras el login.
import { destinoSeguro } from './destinoSeguro'

// PASO 4 · Un loader es una función que React Router llama ANTES de pintar la ruta.
// Lo que devuelve se lee en el componente con useLoaderData().

// Loader de "/libros": lee "?q=" de la URL y devuelve la lista filtrada.
export async function cargarLibros({ url }: LoaderFunctionArgs) {
  // `url` es la URL a la que se está navegando; de ahí sacamos el parámetro de búsqueda.
  const busqueda = url.searchParams.get('q') ?? ''
  // Pedimos los libros a la "API".
  const libros = await listarLibros(busqueda)
  // Devolvemos un objeto simple; el componente lo recibe tal cual.
  return { libros, busqueda }
}

// Loader de "/libros/:libroId": recibe los parámetros de la URL ya extraídos.
export async function cargarLibro({ params }: LoaderFunctionArgs) {
  // params.libroId es "2" en "/libros/2".
  const libro = await obtenerLibro(params.libroId ?? '')
  // PASO 5 · Si no existe, LANZAMOS (throw) un 404: React Router deja de pintar la ruta y busca un ErrorBoundary.
  if (!libro) throw data(`No hay ningún libro con id «${params.libroId}».`, { status: 404 })
  // Si existe, lo devolvemos; el componente ya no tiene que comprobar si es null.
  return { libro }
}

// PASO 5 · Loader que falla a propósito con un error inesperado, para ver el ErrorBoundary general.
export async function cargarErrorDePrueba(): Promise<never> {
  // Un Error normal (no un 404): simula un fallo de red o un bug.
  throw new Error('La API de prueba se cayó. Este error es intencionado.')
}

// PASO 6 · Loader de la raíz: dice si hay sesión, para que el menú muestre «Entrar» o «Salir».
// Tras el login o el logout (que son actions), React Router lo vuelve a ejecutar solo.
export async function cargarSesion() {
  // Usuario actual o null.
  return { usuario: obtenerUsuario() }
}

// PASO 6 · Redirección por loader: la URL antigua "/books/2" lleva a "/libros/2".
export async function redirigirBooks({ params }: LoaderFunctionArgs) {
  // Si viene un id, lo conservamos; si no, vamos a la lista.
  return redirect(params.libroId ? `/libros/${params.libroId}` : '/libros')
}

// PASO 6 · Loader de "/login": si ya entraste, no tiene sentido ver el formulario.
export async function cargarLogin({ url }: LoaderFunctionArgs) {
  // A dónde volver después de entrar ("/admin" si no se indica).
  const redirigirA = destinoSeguro(url.searchParams.get('redirigirA'))
  // Con sesión iniciada, mandamos directamente al destino.
  if (obtenerUsuario()) return redirect(redirigirA)
  // Sin sesión, el formulario necesita saber a dónde volver.
  return { redirigirA }
}

// PASO 6 · Loader protegido de "/admin": solo corre si el middleware dejó pasar.
export async function cargarAdmin({ context }: LoaderFunctionArgs) {
  // El middleware ya comprobó la sesión y guardó al usuario: aquí no hace falta repetirlo.
  const usuario = context.get(usuarioContext)
  // Datos que solo ve quien ha entrado.
  const libros = await listarLibros()
  // Devolvemos el usuario y un dato "privado".
  return { usuario, totalLibros: libros.length }
}
