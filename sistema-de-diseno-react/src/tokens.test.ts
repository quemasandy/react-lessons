// Utilidades de Vitest.
import { describe, expect, it } from 'vitest'
// Lectura de archivos para inspeccionar el CSS generado.
import { readFileSync } from 'node:fs'
// Tokens del tema claro.
import claro from './styles/generated/tokens-light.json'
// Tokens del tema oscuro.
import oscuro from './styles/generated/tokens-dark.json'

// Forma de cada token generado.
type Token = { capa: string; ruta: string; valor: string | number }

// Busca el valor final de un token por su ruta.
function valor(tokens: Token[], ruta: string) {
  // Token encontrado.
  const token = tokens.find((t) => t.ruta === ruta)
  // Falla claro si el nombre no existe.
  if (!token) throw new Error(`No existe el token ${ruta}`)
  // Devuelve el valor como texto.
  return String(token.valor)
// Cierre de valor.
}

// Luminancia relativa según WCAG 2.x.
function luminancia(hex: string) {
  // Quita # y toma los tres canales.
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255)
  // Convierte de sRGB a lineal.
  const lineal = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  // Fórmula de luminancia.
  return 0.2126 * lineal(r) + 0.7152 * lineal(g) + 0.0722 * lineal(b)
// Cierre de luminancia.
}

// Relación de contraste entre dos colores (de 1 a 21).
function contraste(a: string, b: string) {
  // Luminancias ordenadas.
  const [claroL, oscuroL] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  // Fórmula de WCAG.
  return (claroL + 0.05) / (oscuroL + 0.05)
// Cierre de contraste.
}

// Pares que deben cumplir contraste: [texto o borde, fondo, mínimo].
const pares: [string, string, number][] = [
  // Texto principal sobre lienzo y superficie.
  ['color.fg.default', 'color.bg.canvas', 4.5],
  // Texto principal sobre superficie.
  ['color.fg.default', 'color.bg.surface', 4.5],
  // Texto secundario sobre superficie.
  ['color.fg.muted', 'color.bg.surface', 4.5],
  // Texto secundario sobre fondo sutil (cabeceras de tabla).
  ['color.fg.muted', 'color.bg.subtle', 4.5],
  // Texto del botón principal.
  ['color.fg.on-accent', 'color.accent.bg', 4.5],
  // Texto del botón principal en hover.
  ['color.fg.on-accent', 'color.accent.bg-hover', 4.5],
  // Texto del botón destructivo.
  ['color.fg.on-danger', 'color.danger.bg', 4.5],
  // Texto del botón destructivo en hover.
  ['color.fg.on-danger', 'color.danger.bg-hover', 4.5],
  // Enlaces.
  ['color.accent.fg', 'color.bg.surface', 4.5],
  // Errores de validación.
  ['color.danger.fg', 'color.bg.surface', 4.5],
  // Insignias.
  ['color.accent.subtle-fg', 'color.accent.subtle-bg', 4.5],
  // Insignia de error.
  ['color.danger.subtle-fg', 'color.danger.subtle-bg', 4.5],
  // Insignia de éxito.
  ['color.success.subtle-fg', 'color.success.subtle-bg', 4.5],
  // Insignia de aviso.
  ['color.warning.subtle-fg', 'color.warning.subtle-bg', 4.5],
  // Borde de campos: componente de interfaz, 3:1 (WCAG 1.4.11).
  ['color.border.input', 'color.bg.surface', 3],
  // Anillo de foco sobre el lienzo.
  ['color.border.focus', 'color.bg.canvas', 3],
// Cierre de pares.
]

// Contraste en ambos temas.
describe.each([
  // Tema claro.
  ['claro', claro as Token[]],
  // Tema oscuro.
  ['oscuro', oscuro as Token[]],
// Cierre de la tabla de temas.
])('contraste WCAG en el tema %s', (_nombre, tokens) => {
  // Una prueba por par.
  it.each(pares)('%s sobre %s ≥ %s:1', (frente, fondo, minimo) => {
    // Calcula y compara.
    expect(contraste(valor(tokens, frente), valor(tokens, fondo))).toBeGreaterThanOrEqual(minimo)
  // Cierre de it.each.
  })
// Cierre de describe.each.
})

// Reglas de arquitectura de los tokens.
describe('arquitectura de tokens', () => {
  // Ambos temas deben definir exactamente los mismos semánticos.
  it('los dos temas tienen los mismos nombres semánticos', () => {
    // Rutas semánticas de un tema.
    const rutas = (tokens: Token[]) => tokens.filter((t) => t.capa === 'semántico').map((t) => t.ruta).sort()
    // Comparación.
    expect(rutas(oscuro as Token[])).toEqual(rutas(claro as Token[]))
  // Cierre de la prueba.
  })

  // Los primitivos son privados: no deben aparecer como variables CSS.
  it('el CSS generado no expone primitivos', () => {
    // Une el CSS de ambos temas y de componentes.
    const css = ['theme-light', 'theme-dark', 'components'].map((f) => readFileSync(`src/styles/generated/${f}.css`, 'utf8')).join('\n')
    // Ninguna variable de paleta cruda.
    expect(css).not.toMatch(/--ds-color-(gray|blue|red|green|amber)-/)
  // Cierre de la prueba.
  })
// Cierre de describe.
})
