// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 02-rotacion</strong> · Cada refresh entrega un refresh token nuevo y retira el anterior. Si un token retirado
      reaparece, el servidor asume un robo y revoca toda la sesión. Experimento: usa el <em>Simulador de robo</em> y mira la cadena en
      Admin → Sesiones.
    </div>
  )
}
