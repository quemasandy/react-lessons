// Form envía a la action; useActionData lee su error; useLoaderData lee el destino.
import { Form, useActionData, useLoaderData } from 'react-router'
// Tipo de la action de login.
import type { loginAction } from '../actions'
// Tipo del loader de login.
import type { cargarLogin } from '../loaders'

// Página "/login" con un inicio de sesión simulado (solo nombre, sin contraseña).
export default function Login() {
  // A dónde volver después de entrar.
  const { redirigirA } = useLoaderData<typeof cargarLogin>()
  // Error de validación, si la action lo devolvió.
  const resultado = useActionData<typeof loginAction>()

  // Formulario de entrada.
  return (
    // POST a la action de esta ruta.
    <Form method="post">
      {/* Título. */}
      <h1>Entrar</h1>
      {/* Aviso de que es una simulación. */}
      <p>Login simulado: escribe cualquier nombre. No hay contraseñas ni servidor.</p>
      {/* Campo oculto: viaja con el formulario para que la action sepa a dónde redirigir. */}
      <input type="hidden" name="redirigirA" value={redirigirA} />
      {/* Campo del nombre. */}
      <p>
        {/* Etiqueta asociada. */}
        <label htmlFor="nombre">Nombre</label>
        {/* Clave "nombre" en FormData. */}
        <input id="nombre" name="nombre" />
        {/* Error si se envió vacío. */}
        {resultado?.error && <span className="error">{resultado.error}</span>}
      </p>
      {/* Envío. */}
      <button type="submit">Entrar</button>
    </Form>
  )
}
