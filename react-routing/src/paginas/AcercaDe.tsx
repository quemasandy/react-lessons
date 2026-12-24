// Link enlaza; Navigate redirige al pintarse; useNavigate navega desde código; useSearchParams lee "?...".
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'

// Página de la ruta "/acerca".
export default function AcercaDe() {
  // Función para cambiar de ruta sin que el usuario pulse un enlace.
  const navigate = useNavigate()
  // Parámetros de búsqueda de la URL.
  const [searchParams] = useSearchParams()

  // PASO 6 · Redirección con componente: si la URL es "/acerca?ir=inicio", pintar <Navigate> nos lleva a "/".
  // replace sustituye la entrada del historial, así «Atrás» no vuelve a "/acerca?ir=inicio".
  if (searchParams.get('ir') === 'inicio') return <Navigate to="/" replace />

  // Contenido de la página.
  return (
    // Fragmento para agrupar sin un div extra.
    <>
      {/* Título de la página. */}
      <h1>Acerca de</h1>
      {/* Contexto del ejercicio. */}
      <p>Ejercicio para aprender React Router paso a paso.</p>
      {/* Navegación programática: navigate('/') hace lo mismo que pulsar un <Link to="/">. */}
      <button type="button" onClick={() => navigate('/')}>
        {/* Texto del botón. */}
        Volver al inicio con useNavigate
      </button>
      {/* Comparación: un <a> normal también llega, pero recarga toda la página y se pierde el estado. */}
      <p>
        {/* Enlace HTML clásico, para que veas la recarga en la pestaña Red del navegador. */}
        <a href="/">Volver con un &lt;a&gt; normal (recarga completa)</a>
      </p>
      {/* Enlaces para probar el paso 5. */}
      <p>
        {/* Una URL que no existe: la atrapa la ruta "*". */}
        <Link to="/esto-no-existe">Ir a una URL que no existe</Link>
        {/* Separador. */}
        {' · '}
        {/* Una ruta cuyo loader falla: la atrapa el ErrorBoundary. */}
        <Link to="/error-de-prueba">Ir a una ruta que falla</Link>
      </p>
      {/* Enlaces para probar el paso 6. */}
      <p>
        {/* URL antigua: su loader redirige a "/libros/1". */}
        <Link to="/books/1">Ir a /books/1 (URL antigua)</Link>
        {/* Separador. */}
        {' · '}
        {/* Esta misma página con "?ir=inicio": <Navigate> redirige al pintarse. */}
        <Link to="/acerca?ir=inicio">Probar &lt;Navigate&gt;</Link>
      </p>
    </>
  )
}
