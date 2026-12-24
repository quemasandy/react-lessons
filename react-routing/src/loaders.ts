// data crea una respuesta con estado HTTP; LoaderFunctionArgs tipa los argumentos de cada loader.
import { data, type LoaderFunctionArgs } from 'react-router'
// Funciones de la "API" de libros.
import { listarLibros, obtenerLibro } from './datos/libros'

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
