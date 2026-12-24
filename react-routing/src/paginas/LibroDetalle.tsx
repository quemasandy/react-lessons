// useLoaderData lee lo que devolvió el loader de esta ruta.
import { useLoaderData } from 'react-router'
// Tipo del loader, para que useLoaderData sepa qué devuelve.
import type { cargarLibro } from '../loaders'

// Detalle de un libro: se pinta en "/libros/:libroId".
export default function LibroDetalle() {
  // PASO 4 · Ya no buscamos el libro aquí: el loader lo hizo con params.libroId antes de pintar.
  const { libro, libroId } = useLoaderData<typeof cargarLibro>()

  // Si el id no existe, lo decimos (en el paso 5 esto pasa a ser un error 404 de verdad).
  if (!libro) return <p>No hay ningún libro con id «{libroId}».</p>

  // Ficha del libro.
  return (
    // Artículo con la información.
    <article>
      {/* Título del libro. */}
      <h2>{libro.titulo}</h2>
      {/* Autor y año. */}
      <p>
        {/* Datos del libro. */}
        {libro.autor} · {libro.anio}
      </p>
    </article>
  )
}
