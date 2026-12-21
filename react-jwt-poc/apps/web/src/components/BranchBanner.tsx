// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 03-token-version</strong> · Cada JWT lleva la <code>tokenVersion</code> del usuario y el servidor la compara con la DB
      en cada request. Experimento: entra como operador en una ventana de incógnito y, desde otra como admin, pulsa{' '}
      <em>invalidar sesiones</em>: su siguiente request falla al instante, sin esperar a que expire el token.
    </div>
  )
}
