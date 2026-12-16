// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 01-refresh-basico</strong> · Access token de 1 min + refresh token guardado hasheado en la DB. Experimento:
      degrádate a OPERATOR, activa la sonda automática y mira cómo, al expirar el access token, el cliente refresca y el nuevo
      token trae el rol de la DB.
    </div>
  )
}
