// Rol: banda superior que explica qué rama del curso está corriendo y qué probar.
// Capa: componente de React (presentacional). Cambia en cada rama.

export function BranchBanner() {
  return (
    <div className="banner">
      <strong>Rama 06-cookies-httponly</strong> · Los tokens viven en cookies <code>httpOnly</code>: este JavaScript ya no puede
      leerlos, y el servidor los renueva con <code>Set-Cookie</code>. Experimento: en <em>Laboratorio XSS / CSRF</em>, mira qué
      puede robar un script inyectado (nada útil) y qué puede hacer igual (usar tu sesión mientras está en la página).
    </div>
  )
}
