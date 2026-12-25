// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 07-push-refresh</strong> · El servidor mantiene un canal Server-Sent Events con cada pestaña y avisa
      &quot;refresca ahora&quot; cuando algo cambia. Experimento: entra como operador en una ventana de incógnito y, desde otra como
      admin, cámbiale el rol: su pestaña refresca al instante y muestra el rol nuevo, sin esperar a que expire el token.
    </div>
  )
}
