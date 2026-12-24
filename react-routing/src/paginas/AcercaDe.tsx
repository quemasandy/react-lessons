// useNavigate devuelve una función para navegar desde código (por ejemplo, tras pulsar un botón).
import { useNavigate } from 'react-router'
// Menú compartido con los enlaces.
import Menu from '../componentes/Menu'

// Página de la ruta "/acerca".
export default function AcercaDe() {
  // Función para cambiar de ruta sin que el usuario pulse un enlace.
  const navigate = useNavigate()

  // Contenido de la página.
  return (
    // Fragmento para agrupar sin un div extra.
    <>
      {/* Enlaces de navegación. */}
      <Menu />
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
    </>
  )
}
