// Rol: leer una cookie NO httpOnly desde JavaScript (solo csrf_token: las de los tokens son invisibles aquí).
// Capa: utilidad pura del frontend.

export function readCookie(name: string): string | null {
  // document.cookie solo muestra las cookies sin httpOnly. access_token y refresh_token nunca aparecen.
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}
