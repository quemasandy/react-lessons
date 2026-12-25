// Rol: leer el payload de un JWT en los tests (sin verificar la firma: solo para inspeccionar claims).
// Capa: tooling de tests.

export function decodePayload(token: string): Record<string, any> {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
}
