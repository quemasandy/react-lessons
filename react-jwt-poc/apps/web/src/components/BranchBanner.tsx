// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 00-base</strong> · Un solo access token de 24h, sin refresh. Experimento: entra como admin, degrádate a
      OPERATOR en el panel de admin y vuelve a llamar a <code>/lab/admin-report</code>.
    </div>
  )
}
