// Tokens generados del tema claro.
import claro from '../styles/generated/tokens-light.json'
// Tokens generados del tema oscuro.
import oscuro from '../styles/generated/tokens-dark.json'

// Forma de cada token en el JSON generado por scripts/build-tokens.mjs.
type Token = { capa: string; ruta: string; variable: string; tipo: string; valor: string | number; descripcion: string }

// Tabla de tokens de una capa, con muestra de color en ambos temas.
export function TokenTable({ capa, prefijo = '' }: { capa: 'primitivo' | 'semántico' | 'componente'; prefijo?: string }) {
  // Filtra por capa y por prefijo de ruta (por ejemplo «color.»).
  const filas = (claro as Token[]).filter((t) => t.capa === capa && t.ruta.startsWith(prefijo))
  // Índice del tema oscuro por ruta.
  const valoresOscuros = new Map((oscuro as Token[]).map((t) => [t.ruta, t.valor]))
  // Tabla HTML sencilla.
  return (
    // Tabla.
    <table>
      {/* Cabecera. */}
      <thead>
        {/* Títulos. */}
        <tr><th>Token</th><th>Variable CSS</th><th>Claro</th><th>Oscuro</th><th>Uso</th></tr>
      {/* Cierre de la cabecera. */}
      </thead>
      {/* Filas. */}
      <tbody>
        {/* Una fila por token. */}
        {filas.map((t) => (
          // Fila.
          <tr key={t.ruta}>
            {/* Ruta. */}
            <td><code>{t.ruta}</code></td>
            {/* Los primitivos no tienen variable pública. */}
            <td>{capa === 'primitivo' ? <em>privado</em> : <code>{t.variable}</code>}</td>
            {/* Valor claro con muestra si es color. */}
            <td><Muestra tipo={t.tipo} valor={t.valor} /></td>
            {/* Valor oscuro. */}
            <td><Muestra tipo={t.tipo} valor={valoresOscuros.get(t.ruta) ?? t.valor} /></td>
            {/* Descripción. */}
            <td>{t.descripcion}</td>
          {/* Cierre de la fila. */}
          </tr>
        // Cierre del map.
        ))}
      {/* Cierre del cuerpo. */}
      </tbody>
    {/* Cierre de la tabla. */}
    </table>
  // Cierre del return.
  )
// Cierre de TokenTable.
}

// Valor con un cuadrito de color cuando aplica.
function Muestra({ tipo, valor }: { tipo: string; valor: string | number }) {
  // Solo los colores llevan cuadrito.
  if (tipo !== 'color') return <code>{String(valor)}</code>
  // Cuadrito y código.
  return (
    // Fila en línea.
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {/* Cuadrito con borde para que se vea también el blanco. */}
      <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 4, background: String(valor), border: '1px solid #8884' }} />
      {/* Valor. */}
      <code>{String(valor)}</code>
    {/* Cierre de la fila. */}
    </span>
  // Cierre del return.
  )
// Cierre de Muestra.
}
