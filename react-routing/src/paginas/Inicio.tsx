// Menú compartido con los enlaces.
import Menu from '../componentes/Menu'

// Página de la ruta "/".
export default function Inicio() {
  // Contenido de la página de inicio.
  return (
    // Fragmento para devolver varios elementos sin un div extra.
    <>
      {/* Enlaces de navegación. */}
      <Menu />
      {/* Título de la página. */}
      <h1>Biblioteca</h1>
      {/* Explicación breve de lo que muestra este paso. */}
      <p>Pulsa «Acerca de»: la URL cambia y la página también, pero el navegador no recarga.</p>
    </>
  )
}
