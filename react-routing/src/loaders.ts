// Tipo de los argumentos que React Router pasa a cada loader.
import type { LoaderFunctionArgs } from 'react-router'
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
  // Devolvemos el libro, o null si no existe (el paso 5 lo convierte en un 404).
  return { libro: libro ?? null, libroId: params.libroId }
}
