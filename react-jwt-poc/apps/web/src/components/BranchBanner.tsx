// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 05-denylist-jti</strong> · Cada access token tiene un <code>jti</code> único y el servidor puede revocar{' '}
      <em>ese</em> token, y solo ese, hasta que expire. Experimento: en <em>Access token robado</em>, deja que el atacante copie tu
      token, revócalo y mira el log: el atacante queda fuera y tú refrescas sin enterarte.
    </div>
  )
}
