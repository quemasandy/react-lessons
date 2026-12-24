// Form envía formularios a través del router; Link enlaza; Outlet pinta la hija; useLoaderData lee el loader.
import { Form, Link, Outlet, useLoaderData } from 'react-router'
// Tipo del loader, para que useLoaderData sepa qué devuelve.
import type { cargarLibros } from '../loaders'

// Layout de "/libros": lista a la izquierda (con buscador) y la ruta hija al lado.
export default function LayoutLibros() {
  // PASO 4 · Los datos ya llegan cargados: el loader corrió antes de pintar, sin useEffect ni useState.
  const { libros, busqueda } = useLoaderData<typeof cargarLibros>()

  // Lista + detalle.
  return (
    // Sección de la página dedicada a libros.
    <section>
      {/* Título que se mantiene mientras navegas entre las rutas hijas de /libros. */}
      <h1>Libros</h1>
      {/* Form con method="get" navega a "/libros?q=...": cambia la URL y React Router vuelve a llamar al loader. */}
      <Form method="get" role="search">
        {/* Etiqueta y campo del buscador. */}
        <label>
          {/* Texto de la etiqueta. */}
          Buscar{' '}
          {/* `name="q"` se convierte en "?q=" al enviar; defaultValue muestra la búsqueda actual. */}
          <input type="search" name="q" defaultValue={busqueda} />
        </label>{' '}
        {/* Enviar el formulario dispara la navegación. */}
        <button type="submit">Buscar</button>
      </Form>
      {/* Enlace a la ruta del formulario de alta. */}
      <p>
        {/* "/libros/nuevo" gana a "/libros/:libroId" porque un segmento fijo es más específico. */}
        <Link to="/libros/nuevo">+ Añadir libro</Link>
      </p>
      {/* Lista de resultados. */}
      <ul>
        {/* Un elemento por libro; `key` ayuda a React a identificar cada fila. */}
        {libros.map((libro) => (
          // Fila de la lista.
          <li key={libro.id}>
            {/* Enlace con parámetro dinámico; conservamos "?q=" para no perder la búsqueda. */}
            <Link to={{ pathname: `/libros/${libro.id}`, search: busqueda ? `?q=${encodeURIComponent(busqueda)}` : '' }}>
              {/* Título del libro. */}
              {libro.titulo}
            </Link>
          </li>
        ))}
      </ul>
      {/* Aviso cuando la búsqueda no encuentra nada. */}
      {libros.length === 0 && <p>Ningún libro coincide con «{busqueda}».</p>}
      {/* Aquí se pinta la ruta índice, el detalle o el formulario de alta. */}
      <Outlet />
    </section>
  )
}
