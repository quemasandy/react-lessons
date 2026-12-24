// Link para enlazar, Outlet para la ruta hija y useSearchParams para leer y escribir "?q=...".
import { Link, Outlet, useSearchParams } from 'react-router'
// Función que filtra los libros.
import { listarLibros } from '../datos/libros'

// Layout de "/libros": lista a la izquierda (con buscador) y la ruta hija al lado.
export default function LayoutLibros() {
  // PASO 3 · useSearchParams funciona como useState, pero el valor vive en la URL: "/libros?q=borges".
  const [searchParams, setSearchParams] = useSearchParams()
  // Lee el parámetro "q"; si no está en la URL, usamos cadena vacía.
  const busqueda = searchParams.get('q') ?? ''
  // Libros que coinciden con la búsqueda.
  const libros = listarLibros(busqueda)

  // Lista + detalle.
  return (
    // Sección de la página dedicada a libros.
    <section>
      {/* Título que se mantiene mientras navegas entre las rutas hijas de /libros. */}
      <h1>Libros</h1>
      {/* Etiqueta y campo del buscador. */}
      <label>
        {/* Texto de la etiqueta. */}
        Buscar{' '}
        {/* El valor sale de la URL; al escribir, cambiamos la URL y React vuelve a pintar. */}
        <input
          // Tipo de campo de búsqueda.
          type="search"
          // Valor actual, leído de "?q=".
          value={busqueda}
          // Al escribir, escribimos "?q=texto" (o lo quitamos si está vacío).
          onChange={(evento) => {
            // Texto que escribió el usuario.
            const texto = evento.target.value
            // replace: true evita llenar el historial con una entrada por cada letra.
            setSearchParams(texto ? { q: texto } : {}, { replace: true })
          }}
        />
      </label>
      {/* Lista de resultados. */}
      <ul>
        {/* Un elemento por libro; `key` ayuda a React a identificar cada fila. */}
        {libros.map((libro) => (
          // Fila de la lista.
          <li key={libro.id}>
            {/* Enlace con parámetro dinámico; conservamos "?q=" para no perder la búsqueda. */}
            <Link to={{ pathname: `/libros/${libro.id}`, search: searchParams.toString() }}>
              {/* Título del libro. */}
              {libro.titulo}
            </Link>
          </li>
        ))}
      </ul>
      {/* Aviso cuando la búsqueda no encuentra nada. */}
      {libros.length === 0 && <p>Ningún libro coincide con «{busqueda}».</p>}
      {/* Aquí se pinta la ruta índice o el detalle del libro. */}
      <Outlet />
    </section>
  )
}
