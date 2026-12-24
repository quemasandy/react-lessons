// Form envía al action de la ruta; useActionData lee lo que devolvió; useNavigation da el estado del envío.
import { Form, useActionData, useNavigation } from 'react-router'
// Tipo de la action, para que useActionData sepa qué devuelve.
import type { crearLibroAction } from '../actions'

// Formulario de alta en "/libros/nuevo".
export default function NuevoLibro() {
  // Si la action devolvió errores, llegan aquí; si no ha habido envío, es undefined.
  const resultado = useActionData<typeof crearLibroAction>()
  // Errores por campo (o un objeto vacío).
  const errores = resultado?.errores ?? {}
  // "submitting" mientras la action está en marcha.
  const enviando = useNavigation().state === 'submitting'

  // Formulario.
  return (
    // PASO 4 · <Form method="post"> no recarga la página: React Router llama a la action de esta ruta.
    <Form method="post">
      {/* Título del formulario. */}
      <h2>Nuevo libro</h2>
      {/* Campo del título. */}
      <p>
        {/* Etiqueta asociada al campo. */}
        <label htmlFor="titulo">Título</label>
        {/* `name` es la clave con la que la action lo lee en FormData. */}
        <input id="titulo" name="titulo" />
        {/* Error del campo, si lo hay. */}
        {errores.titulo && <span className="error">{errores.titulo}</span>}
      </p>
      {/* Campo del autor. */}
      <p>
        {/* Etiqueta asociada al campo. */}
        <label htmlFor="autor">Autor</label>
        {/* Clave "autor" en FormData. */}
        <input id="autor" name="autor" />
        {/* Error del campo, si lo hay. */}
        {errores.autor && <span className="error">{errores.autor}</span>}
      </p>
      {/* Campo del año. */}
      <p>
        {/* Etiqueta asociada al campo. */}
        <label htmlFor="anio">Año</label>
        {/* Clave "anio" en FormData; el navegador muestra teclado numérico. */}
        <input id="anio" name="anio" inputMode="numeric" />
        {/* Error del campo, si lo hay. */}
        {errores.anio && <span className="error">{errores.anio}</span>}
      </p>
      {/* Botón de envío, desactivado mientras la action trabaja. */}
      <button type="submit" disabled={enviando}>
        {/* Texto según el estado. */}
        {enviando ? 'Guardando…' : 'Guardar'}
      </button>
    </Form>
  )
}
