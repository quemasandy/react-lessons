// Página de la ruta índice "/". Ya no incluye el menú: lo pone el layout.
export default function Inicio() {
  // Contenido de la página de inicio.
  return (
    // Fragmento para devolver varios elementos sin un div extra.
    <>
      {/* Título de la página. */}
      <h1>Biblioteca</h1>
      {/* Explicación breve de lo que muestra este paso. */}
      <p>Navega por el menú: el menú y el pie se quedan, solo cambia lo de en medio.</p>
    </>
  )
}
