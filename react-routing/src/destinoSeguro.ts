// PASO 6 · Solo aceptamos destinos internos ("/admin"), nunca "https://otro-sitio" ni "//otro-sitio".
// Si no, un enlace malicioso podría usar tu login para mandar al usuario a una web falsa.
export function destinoSeguro(destino: string | null): string {
  // Debe empezar por una sola barra.
  if (destino && destino.startsWith('/') && !destino.startsWith('//')) return destino
  // Cualquier otra cosa vuelve al panel.
  return '/admin'
}
