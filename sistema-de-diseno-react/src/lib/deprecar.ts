// Avisos de deprecación: dicen al equipo de producto qué dejar de usar antes de que lo borremos en la siguiente major.

// Recuerda qué avisos ya salieron para no llenar la consola en cada render.
const yaAvisados = new Set<string>()

// Lee NODE_ENV sin depender de los tipos de Node: el bundler de la app lo reemplaza; en el navegador puede no existir.
const entorno = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV

// Muestra un aviso una sola vez y solo fuera de producción.
export function deprecar(clave: string, mensaje: string) {
  // En producción no se avisa: el usuario final no debe ver mensajes de desarrollo.
  if (entorno === 'production' || yaAvisados.has(clave)) return
  // Marca la clave como avisada.
  yaAvisados.add(clave)
  // Imprime el aviso con un prefijo que identifica al sistema.
  console.warn(`[sistema-ui] ${mensaje}`)
// Cierre de deprecar.
}
