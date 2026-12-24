// useParams lee los segmentos dinámicos de la URL, como ":libroId".
import { useParams } from 'react-router'
// Función que busca un libro por id.
import { obtenerLibro } from '../datos/libros'

// Detalle de un libro: se pinta en "/libros/:libroId".
export default function LibroDetalle() {
  // PASO 3 · Para "/libros/2", useParams() devuelve { libroId: '2' } (siempre texto).
  const { libroId } = useParams()
  // Buscamos el libro con ese id.
  const libro = obtenerLibro(libroId ?? '')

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
