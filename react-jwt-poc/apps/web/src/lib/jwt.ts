// Rol: tipo de los claims del JWT que muestra la UI.
// Capa: tipos del frontend.
// 06: el front ya NO decodifica el JWT: no puede leerlo (cookie httpOnly). El servidor le devuelve los claims
// aparte. El decodificador base64url que vivía aquí sigue en las ramas 00–05.

export interface JwtPayload {
  sub?: string
  email?: string
  role?: string
  iat?: number
  exp?: number
  jti?: string
  [claim: string]: unknown
}
