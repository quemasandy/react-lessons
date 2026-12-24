// useLoaderData lee lo que devolvió el loader de esta ruta.
import { useLoaderData } from 'react-router'
// Tipo del loader, para que useLoaderData sepa qué devuelve.
import type { cargarLibro } from '../loaders'

// Detalle de un libro: se pinta en "/libros/:libroId".
export default function LibroDetalle() {
  // El loader ya buscó el libro. Desde el paso 5, si no existe ni siquiera llegamos aquí: se pinta ErrorLibro.
  const { libro } = useLoaderData<typeof cargarLibro>()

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
