// Rol: decodificar un JWT en el navegador para MOSTRARLO (header, payload, firma).
// Capa: utilidad pura del frontend.
// Decodificar ≠ verificar. El front no tiene el secreto, así que no puede (ni debe) validar la firma:
// usa los claims solo para la UI. La decisión de seguridad siempre la toma el servidor.

export interface DecodedJwt {
  header: Record<string, unknown>
  payload: JwtPayload
  signature: string
  parts: [string, string, string]
}

export interface JwtPayload {
  sub?: string
  email?: string
  role?: string
  iat?: number
  exp?: number
  [claim: string]: unknown
}

function base64UrlDecode(segment: string): string {
  // JWT usa base64url (sin padding, con - y _). atob espera base64 clásico.
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=')
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function decodeJwt(token: string): DecodedJwt | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    return {
      header: JSON.parse(base64UrlDecode(parts[0])),
      payload: JSON.parse(base64UrlDecode(parts[1])),
      signature: parts[2],
      parts: parts as [string, string, string],
    }
  } catch {
    return null
  }
}
