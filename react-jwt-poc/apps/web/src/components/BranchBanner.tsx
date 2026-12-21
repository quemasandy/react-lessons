// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 04-corte-global</strong> · El servidor rechaza todo access token con <code>iat</code> anterior a una fecha de
      corte, para TODOS los usuarios. Experimento: en Admin pulsa <em>todos deben refrescar</em> y mira el log: 401 → REFRESH →
      RETRY sin que nadie note nada. Luego prueba <em>todos deben volver a iniciar sesión</em>.
    </div>
  )
}
